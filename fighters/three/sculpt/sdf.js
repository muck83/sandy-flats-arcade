// Sculpting kit: signed distance shapes -> smooth meshes (surface nets, pulled onto the true surface), with baked shade and skin weights
const L=Math.hypot,mx=Math.max,mn=Math.min,ab=Math.abs;
const S={};
S.sph=(c,r)=>p=>L(p[0]-c[0],p[1]-c[1],p[2]-c[2])-r;
S.ell=(c,r)=>p=>{const x=(p[0]-c[0]),y=(p[1]-c[1]),z=(p[2]-c[2]);const k0=L(x/r[0],y/r[1],z/r[2]),k1=L(x/(r[0]*r[0]),y/(r[1]*r[1]),z/(r[2]*r[2]));return k1<1e-9?-mn(...r):k0*(k0-1)/k1};
S.cap=(a,b,r1,r2=r1)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],q=d[0]*d[0]+d[1]*d[1]+d[2]*d[2]||1e-9;return p=>{const x=p[0]-a[0],y=p[1]-a[1],z=p[2]-a[2];let t=(x*d[0]+y*d[1]+z*d[2])/q;t=t<0?0:t>1?1:t;return L(x-d[0]*t,y-d[1]*t,z-d[2]*t)-(r1+(r2-r1)*t)}};
S.box=(c,h,r=0)=>p=>{const x=ab(p[0]-c[0])-h[0]+r,y=ab(p[1]-c[1])-h[1]+r,z=ab(p[2]-c[2])-h[2]+r;return L(mx(x,0),mx(y,0),mx(z,0))+mn(mx(x,y,z),0)-r};
S.tor=(c,R,r,ax=1)=>p=>{const v=[p[0]-c[0],p[1]-c[1],p[2]-c[2]],h=v[ax],o=v.filter((_,i)=>i!==ax);return L(L(o[0],o[1])-R,h)-r};
S.cyl=(c,R,h,ax=1,r=0)=>p=>{const v=[p[0]-c[0],p[1]-c[1],p[2]-c[2]],y=ab(v[ax])-h+r,o=v.filter((_,i)=>i!==ax),x=L(o[0],o[1])-R+r;return mn(mx(x,y),0)+L(mx(x,0),mx(y,0))-r};
S.pl=(n,d)=>{const l=L(...n);n=n.map(v=>v/l);return p=>p[0]*n[0]+p[1]*n[1]+p[2]*n[2]-d};// solid where n.p<d
S.u=(...f)=>p=>{let m=1e9;for(const g of f){const d=g(p);if(d<m)m=d}return m};
S.i=(...f)=>p=>{let m=-1e9;for(const g of f){const d=g(p);if(d>m)m=d}return m};
S.su=(k,...f)=>p=>{let a=f[0](p);for(let i=1;i<f.length;i++){const b=f[i](p),h=mx(k-ab(a-b),0)/k;a=mn(a,b)-h*h*k*.25}return a};
S.sub=(a,b,k=0)=>p=>{const x=a(p),y=-b(p);if(!k)return mx(x,y);const h=mx(k-ab(x-y),0)/k;return mx(x,y)+h*h*k*.25};
S.si=(k,a,b)=>p=>{const x=a(p),y=b(p),h=mx(k-ab(x-y),0)/k;return mx(x,y)+h*h*k*.25};
S.sis=(k,...f)=>f.reduce((a,b)=>S.si(k,a,b));
S.off=(f,o)=>p=>f(p)-o;S.shell=(f,t)=>p=>ab(f(p))-t;
S.mir=f=>p=>f([ab(p[0]),p[1],p[2]]);
S.sc=(f,c,s)=>p=>f([c[0]+(p[0]-c[0])/s[0],c[1]+(p[1]-c[1])/s[1],c[2]+(p[2]-c[2])/s[2]])*mn(...s);
S.rot=(f,c,e)=>{const[a,b,g]=e.map(v=>v*Math.PI/180),ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),cg=Math.cos(g),sg=Math.sin(g);
 // rotates the shape by Rz*Ry*Rx about c (samples with the inverse)
 return p=>{let x=p[0]-c[0],y=p[1]-c[1],z=p[2]-c[2],t;t=cg*x+sg*y;y=-sg*x+cg*y;x=t;t=cb*x-sb*z;z=sb*x+cb*z;x=t;t=ca*y+sa*z;z=-sa*y+ca*z;y=t;return f([x+c[0],y+c[1],z+c[2]])}};
S.disp=(f,g)=>p=>f(p)+g(p);
S.grad=(f,p,e=.0012)=>{const g=[f([p[0]+e,p[1],p[2]])-f([p[0]-e,p[1],p[2]]),f([p[0],p[1]+e,p[2]])-f([p[0],p[1]-e,p[2]]),f([p[0],p[1],p[2]+e])-f([p[0],p[1],p[2]-e])],l=L(...g)||1;return g.map(v=>v/l)};
S.mesh=(f,lo,hi,h)=>{const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/h)+2),[X,Y,Z]=n,id=(x,y,z)=>x+X*(y+Y*z),D=new Float32Array(X*Y*Z),P=(x,y,z)=>[lo[0]+(x-.5)*h,lo[1]+(y-.5)*h,lo[2]+(z-.5)*h];
 // coarse skip: 4-cell blocks far from the surface
 for(let z=0;z<Z;z+=4)for(let y=0;y<Y;y+=4)for(let x=0;x<X;x+=4){const d=f(P(x+1.5,y+1.5,z+1.5)),far=ab(d)>h*5;for(let c=z;c<mn(z+4,Z);c++)for(let b=y;b<mn(y+4,Y);b++)for(let a=x;a<mn(x+4,X);a++)D[id(a,b,c)]=far?d:f(P(a,b,c))}
 const V=[],I=[],M=new Int32Array(X*Y*Z).fill(-1),E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
 for(let z=0;z<Z-1;z++)for(let y=0;y<Y-1;y++)for(let x=0;x<X-1;x++){const v=[];let s=0;for(let k=0;k<8;k++){v[k]=D[id(x+(k&1),y+(k>>1&1),z+(k>>2))];if(v[k]<0)s++}if(s===0||s===8)continue;
  let c=[0,0,0],m=0;for(const[a,b]of E)if(v[a]<0!==v[b]<0){const t=v[a]/(v[a]-v[b]);for(let i=0;i<3;i++){const A=a>>i&1,B=b>>i&1;c[i]+=A+(B-A)*t}m++}
  let p=P(x+c[0]/m,y+c[1]/m,z+c[2]/m);for(let k=0;k<3;k++){const d=f(p),g=S.grad(f,p);p=p.map((q,i)=>q-g[i]*mx(-h*.5,mn(h*.5,d)))}M[id(x,y,z)]=V.length;V.push(p)}
 const q=(a,b,c,d,fl)=>{if(a<0||b<0||c<0||d<0)return;fl?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c)};
 for(let z=1;z<Z-1;z++)for(let y=1;y<Y-1;y++)for(let x=1;x<X-1;x++){const o=D[id(x,y,z)]<0;
  if(o!==D[id(x+1,y,z)]<0)q(M[id(x,y-1,z-1)],M[id(x,y,z-1)],M[id(x,y,z)],M[id(x,y-1,z)],o);
  if(o!==D[id(x,y+1,z)]<0)q(M[id(x-1,y,z-1)],M[id(x-1,y,z)],M[id(x,y,z)],M[id(x,y,z-1)],o);
  if(o!==D[id(x,y,z+1)]<0)q(M[id(x-1,y-1,z)],M[id(x,y-1,z)],M[id(x,y,z)],M[id(x-1,y,z)],o)}
 return{V,I,N:V.map(p=>S.grad(f,p))}};
// a swept blade: a curved spine with a lens-shaped cross-section, made directly (thin shapes sculpt badly on a grid)
S.blade=(pts,w,t,up,n=22,m=10)=>{const V=[],I=[],at=u=>{const k=pts.length-1,x=Math.min(k-1e-6,u*k),i=Math.floor(x),f=x-i,g=j=>pts[Math.max(0,Math.min(k,j))],a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);return[0,1,2].map(q=>.5*(2*b[q]+(c[q]-a[q])*f+(2*a[q]-5*b[q]+4*c[q]-d[q])*f*f+(3*b[q]-a[q]-3*c[q]+d[q])*f*f*f))},nm=v=>{const l=L(...v)||1;return v.map(x=>x/l)},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 for(let i=0;i<=n;i++){const u=i/n,c=at(u),d=nm(at(Math.min(1,u+.01)).map((x,k)=>x-at(Math.max(0,u-.01))[k])),s=nm(cr(up,d)),h=cr(d,s),W=w*(u<.28?.55+.45*Math.sin(u/.28*1.57):Math.pow(1-(u-.28)/.72,.8))+.0006,T=t*(1-u*.85);for(let j=0;j<m;j++){const a=j/m*6.2832,x=Math.cos(a),y=Math.sin(a);V.push(c.map((q,k)=>q+h[k]*x*W+s[k]*y*T*(1-.35*x*x)))}}
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*m+j,b=i*m+(j+1)%m;I.push(a,b,a+m,b,b+m,a+m)}
 const N=V.map(()=>[0,0,0]);for(let i=0;i<I.length;i+=3){const[a,b,c]=[V[I[i]],V[I[i+1]],V[I[i+2]]],g=cr(b.map((x,k)=>x-a[k]),c.map((x,k)=>x-a[k]));for(let k=0;k<3;k++)for(let q=0;q<3;q++)N[I[i+k]][q]+=g[q]}
 // point the faces outwards
 const o=at(.3),q=Math.round(n*.3)*m;let s=0;for(let k=0;k<3;k++)s+=N[q][k]*(V[q][k]-o[k]);if(s<0){for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}for(const v of N)for(let k=0;k<3;k++)v[k]*=-1}
 return{V,I,N:N.map(nm)}};
module.exports=S;
