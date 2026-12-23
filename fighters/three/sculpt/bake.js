// parts + bones -> one packed binary for each fighter
const S=require('./sdf'),fs=require('fs');
const hex=h=>[16,8,0].map(s=>(parseInt(h.slice(1),16)>>s&255)/255);
module.exports=function(name,C){const bn=Object.keys(C.bones),bi=Object.fromEntries(bn.map((b,i)=>[b,i]));
 const all=C.parts.filter(p=>!p.noAO&&!p.raw).map(p=>p),V=[],N=[],K=[],MR=[],SI=[],SW=[],I=[];
 const inBox=(p,b,m)=>p[0]>b[0][0]-m&&p[0]<b[1][0]+m&&p[1]>b[0][1]-m&&p[1]<b[1][1]+m&&p[2]>b[0][2]-m&&p[2]<b[1][2]+m;
 const scene=(q,o)=>{let d=9;for(const p of all){if(!inBox(q,p.box,.16))continue;const e=p.f(q);if(e<d)d=e}return d};
 for(const p of C.parts){const m=p.raw||S.mesh(p.f,p.box[0],p.box[1],p.h||.012),base=V.length;
  m.V.forEach((v,i)=>{const n=m.N[i];V.push(v);N.push(n);
   let ao=0,w=1,t=0;for(const s of[.012,.03,.07,.13]){const q=v.map((c,k)=>c+n[k]*s);ao+=w*Math.max(0,Math.min(1,scene(q)/s));t+=w;w*=.8}ao=p.ao!=null?p.ao:ao/t;
   let c=typeof p.c==='function'?p.c(v,n):p.c;if(typeof c==='string')c=hex(c);K.push([...c,ao]);let mr=typeof p.mr==='function'?p.mr(v,n):p.mr||[0,.75];MR.push(mr);
   if(typeof p.b==='string'){SI.push([bi[p.b],0,0,0]);SW.push([1,0,0,0])}
   else{const L=p.b.map(b=>{const g=C.skin[b];return[bi[b],S.cap(g[0],g[1],0)(v)-(g[2]||0)]}).sort((a,b)=>a[1]-b[1]).slice(0,4),k=p.k||28;let ws=L.map(l=>Math.exp(-(l[1]-L[0][1])*k)),s=ws.reduce((a,b)=>a+b);ws=ws.map(w=>w/s);while(L.length<4){L.push([0,9]);ws.push(0)}SI.push(L.map(l=>l[0]));SW.push(ws)}});
  for(const i of m.I)I.push(base+i);if(process.env.V)console.log(name,p.n||'',m.V.length)}
 const n=V.length,lo=[0,1,2].map(i=>V.reduce((a,v)=>Math.min(a,v[i]),9)),hi=[0,1,2].map(i=>V.reduce((a,v)=>Math.max(a,v[i]),-9)),sc=Math.max(...hi.map((h,i)=>h-lo[i]));
 const pos=new Uint16Array(n*3),nor=new Int8Array(n*4),col=new Uint8Array(n*4),mr=new Uint8Array(n*4),si=new Uint8Array(n*4),sw=new Uint8Array(n*4),ix=new Uint32Array(I);
 for(let i=0;i<n;i++){for(let k=0;k<3;k++){pos[i*3+k]=Math.round((V[i][k]-lo[k])/sc*65535);nor[i*4+k]=Math.round(N[i][k]*127);col[i*4+k]=Math.round(Math.min(1,K[i][k])*255)}col[i*4+3]=Math.round(K[i][3]*255);mr[i*4]=MR[i][0]*255;mr[i*4+1]=MR[i][1]*255;mr[i*4+2]=(MR[i][2]||0)*255;mr[i*4+3]=(MR[i][3]||0)*255;let t=0;for(let k=0;k<4;k++){si[i*4+k]=SI[i][k];sw[i*4+k]=Math.round(SW[i][k]*255);t+=sw[i*4+k]}sw[i*4]+=255-t}
 // decals: a small grid laid on a surface along z
 const dec=(C.decals||[]).map(d=>{const nx=d.nx||14,ny=d.ny||12,P=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=d.c[0]+(i/nx-.5)*d.s[0],y=d.c[1]+(.5-j/ny)*d.s[1];let z=d.c[2],q;for(let k=0;k<60;k++){q=d.f([x,y,z]);if(q<.0004)break;z-=q*.8}P.push(+(x).toFixed(4),+(y).toFixed(4),+(z+(d.lift||.0022)).toFixed(4))}return{n:d.n,b:d.b,nx,ny,P}});
 const pad=b=>{const r=(4-b.length%4)%4;return r?Buffer.concat([b,Buffer.alloc(r)]):b},B=a=>pad(Buffer.from(a.buffer));
 const data=Buffer.concat([B(pos),B(nor),B(col),B(mr),B(si),B(sw),B(ix)]);
 const head={n,ni:ix.length,lo,sc,bones:bn.map(b=>({n:b,p:C.bones[b][0],at:C.bones[b][1]})),dec,pts:C.pts||{}};
 const out=__dirname+'/../mesh/',gz=require('zlib').gzipSync(data,{level:9});fs.writeFileSync(out+name+'.bin',gz);fs.writeFileSync(out+name+'.json',JSON.stringify(head));console.log(name,'points',n,'triangles',ix.length/3,'file',(gz.length/1e6).toFixed(2)+'MB',n>110000||gz.length>1.9e6?'TOO BIG: raise h on the biggest parts (V=1 lists them)':'ok')};
