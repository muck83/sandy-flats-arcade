/* Bob Loop: a big round alarm clock with a face, on one long spring and a wheel. Almost all of him is turned metal, so almost all of
   him is made directly. His dial is a pair of doors (bones drL, drR); behind it are cogs and a cuckoo that is far too big for the case. */
const S=require('./sdf'),{sis,mir,u,su,sub,i,off,cap,sph,ell,box,tor,cyl,pl,rot,disp,sc}=S;
const CY=1.25,W=.15,Q0=.31,Q1=.79; // the middle of the case; the wheel; the two ends of the spring
const GR='#8ede2f',GD='#4d9a22',GK='#2f6a1c',ST='#c2d4db',SD='#687993',NV='#30364b',NK='#1b1e2e',CR='#fff8e4',OR='#ff6748',OD='#c23a24',BR='#f2b63c',BD='#a8701c',BE='#eafaff',BL='#3aa0e8',BM='#1f6fc0',YE='#ffd84a';
const chrome=[.9,.12],steel=[.85,.3],brass=[.88,.24],gloss=[.12,.2],matt=[0,.6];
const B={hips:[null,[0,1.17,0]],chest:['hips',[0,CY,0]],head:['chest',[0,CY+.16,0]]},K={};
const P=[],add=(n,f,b,c,bn,x={})=>P.push(Object.assign({n,f,box:b,c,b:bn},x));
/* ---------- turned parts: a profile [along, radius] spun round an axis, made directly so that edges and stripes stay crisp ---------- */
const nz=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const orient=m=>{for(let q=0;q<m.I.length;q+=3){const[a,b,c]=[m.I[q],m.I[q+1],m.I[q+2]],g=cr(m.V[b].map((x,k)=>x-m.V[a][k]),m.V[c].map((x,k)=>x-m.V[a][k])),n=m.N[a];if(g[0]*(n[0]+m.N[b][0])+g[1]*(n[1]+m.N[b][1])+g[2]*(n[2]+m.N[b][2])<0){m.I[q+1]=c;m.I[q+2]=b}}return m};
const lathe=(o,ax,pr,seg=28,a0=0,a1=6.28319)=>{const a=nz(ax),u0=nz(cr(a,Math.abs(a[1])>.7?[0,0,1]:[0,1,0])),v0=cr(a,u0),V=[],N=[],I=[],sn=[];for(let q=0;q<pr.length-1;q++)sn.push(nz([-(pr[q+1][1]-pr[q][1]),pr[q+1][0]-pr[q][0]]));
 const row=(t,r,n)=>{for(let q=0;q<=seg;q++){const g=a0+(a1-a0)*q/seg,c=Math.cos(g),s=Math.sin(g);V.push(o.map((x,k)=>x+a[k]*t+(u0[k]*c+v0[k]*s)*r));N.push(nz(a.map((x,k)=>x*n[0]+(u0[k]*c+v0[k]*s)*n[1])))}return V.length-seg-1};
 let last=row(pr[0][0],pr[0][1],sn[0]);for(let q=0;q<sn.length;q++){const e=sn[q],f=sn[q+1],dot=f?e[0]*f[0]+e[1]*f[1]:1,n=f&&dot>.35?nz([e[0]+f[0],e[1]+f[1]]):e,r=row(pr[q+1][0],pr[q+1][1],n);for(let g=0;g<seg;g++)I.push(last+g,last+g+1,r+g,last+g+1,r+g+1,r+g);last=f&&dot<=.35?row(pr[q+1][0],pr[q+1][1],f):r}
 return orient({V,I,N})};
const join=(...m)=>{const V=[],N=[],I=[];for(const g of m){const b=V.length;V.push(...g.V);N.push(...g.N);for(const q of g.I)I.push(b+q)}return{V,N,I}};
const flip=m=>orient({V:m.V.map(p=>[-p[0],p[1],p[2]]),N:m.N.map(p=>[-p[0],p[1],p[2]]),I:m.I.slice()}),both=m=>join(m,flip(m));
const raw=(n,m,c,b,x={})=>P.push(Object.assign({n,raw:m,c,b},x));
const disc=(l,r,b=.006)=>[[0,0],[0,r-b],[b,r],[l-b,r],[l,r-b],[l,0]];// a bevelled plug, length l
const dome=(r,h=r)=>[[0,r],[h*.45,r*.86],[h*.82,r*.5],[h,0]];
const bolt=(q,n,r=.0125)=>lathe(q,n,dome(r,r*.8),8);
const Zp=[0,0,1],Xp=[1,0,0],Yp=[0,1,0],C=[0,CY,0];
/* ---------- the case: a drum with a steel bezel, a back plate, a winding key ---------- */
raw('case',lathe(C,Zp,[[-.172,.31],[-.176,.33],[-.17,.365],[-.148,.402],[-.11,.425],[-.036,.433]],72),GR,'chest',{mr:gloss});
raw('case2',lathe(C,Zp,[[.036,.433],[.1,.43],[.13,.424],[.14,.418]],72),GR,'chest',{mr:gloss});
raw('girdle',lathe(C,Zp,[[-.038,.43],[-.036,.441],[-.028,.446],[.028,.446],[.036,.441],[.038,.43]],72),GD,'chest',{mr:gloss});
raw('grivets',join(...[...Array(22)].map((_,k)=>{const a=(k+.5)/22*6.2832,x=Math.cos(a),y=Math.sin(a);return bolt([x*.444,CY+y*.444,0],[x,y,0],.0125)})),BR,'chest',{mr:brass});
raw('bezel',lathe(C,Zp,[[.124,.42],[.128,.436],[.142,.449],[.166,.452],[.186,.443],[.196,.424],[.196,.404],[.186,.39],[.172,.386],[.172,.37]],72),ST,'chest',{mr:chrome});
raw('bezel2',lathe(C,Zp,[[.19,.418],[.202,.414],[.202,.406],[.19,.4]],72),BR,'chest',{mr:brass});
raw('back',lathe(C,Zp,[[-.158,0],[-.158,.3],[-.172,.312]].map(q=>[q[0],q[1]]),48),GD,'chest',{mr:gloss});
raw('backring',lathe(C,Zp,[[-.166,.2],[-.17,.196],[-.17,.12],[-.164,.116]].reverse(),40),GK,'chest',{mr:gloss});
raw('backbolts',join(...[...Array(6)].map((_,k)=>{const a=k/6*6.2832+.5;return bolt([Math.cos(a)*.255,CY+Math.sin(a)*.255,-.158],[0,0,-1],.02)})),ST,'chest',{mr:steel});
B.key=['chest',[0,CY,-.16]];
raw('keypost',lathe([0,CY,-.15],[0,0,-1],[[0,.05],[.02,.05],[.028,.042],[.028,.022],[.13,.022],[.135,.03],[.165,.03],[.17,.02],[.17,0]],20),BR,'key',{mr:brass});
const kw=[.125,CY,-.3];add('keywings',mir(sub(p=>{const x=(p[0]-kw[0])/1.12,y=(p[1]-CY)/.86;return Math.max(Math.hypot(x,y)-.105,Math.abs(p[2]-kw[2])-.017)*.86},p=>{const x=(p[0]-kw[0]-.012),y=(p[1]-CY);return Math.max(Math.hypot(x/1.1,y/.8)-.055,Math.abs(p[2]-kw[2])-.1)*.8},.012)),[[-.26,CY-.12,-.34],[.26,CY+.12,-.26]],BR,'key',{h:.0085,mr:brass});
/* ---------- inside: dark, with cogs ---------- */
raw('well',lathe(C,Zp,[[.172,.372],[.0,.36],[-.09,.35],[-.09,0]],48),'#20263a','chest',{mr:matt,ao:.55});
const cog=(c,r,n,t)=>{const V=[],N=[],I=[],m=n*4,ring=(R,z,nn)=>{for(let k=0;k<=m;k++){const a=k/m*6.2832,q=typeof R==='function'?R(k):R,x=Math.cos(a),y=Math.sin(a);V.push([c[0]+x*q,c[1]+y*q,c[2]+z]);N.push(nn||[x,y,0])}return V.length-m-1},R=k=>k%4<2?r:r*.84,st=(a,b)=>{for(let k=0;k<m;k++)I.push(a+k,a+k+1,b+k,a+k+1,b+k+1,b+k)};st(ring(r*.3,t,[0,0,1]),ring(R,t,[0,0,1]));st(ring(R,t),ring(R,-t));return orient({V,N,I})};
raw('cogs',join(cog([-.13,CY+.12,-.06],.15,11,.014),cog([.15,CY-.14,-.05],.13,10,.014),lathe([-.13,CY+.12,-.06],Zp,disc(.045,.03,.006),12),lathe([.15,CY-.14,-.05],Zp,disc(.045,.026,.006),12)),BR,'chest',{mr:brass,ao:.75});
raw('cogs2',join(cog([.13,CY+.15,-.074],.12,9,.01),cog([-.14,CY-.15,-.074],.14,12,.01),lathe([.13,CY+.15,-.07],Zp,disc(.03,.026,.006),12),lathe([-.14,CY-.15,-.07],Zp,disc(.03,.028,.006),12)),ST,'chest',{mr:steel,ao:.75});
/* ---------- the dial: two doors ---------- */
const DZ=.158,DR=.37,face=p=>Math.max(Math.hypot(p[0],p[1]-CY)-DR,Math.abs(p[2]-DZ-.004)-.012);
for(const[n,m]of[['L',1],['R',-1]]){B['dr'+n]=['chest',[m*(DR-.004),CY,DZ]];const h=m>0?[1.5708,4.7124]:[-1.5708,1.5708],O=[0,CY,DZ];
 raw('door'+n,lathe(O,Zp,[[.016,.292],[.016,.0]],30,...h),CR,'dr'+n,{mr:[0,.42],ao:1});raw('dooro'+n,lathe(O,Zp,[[.016,.352],[.016,.308]],30,...h),CR,'dr'+n,{mr:[0,.42],ao:.92});
 raw('dline'+n,lathe(O,Zp,[[.0165,.308],[.0165,.292]],30,...h),GD,'dr'+n,{mr:[0,.4],ao:1});
 raw('drim'+n,lathe(O,Zp,[[-.012,.0],[-.012,.37],[.01,.37],[.022,.366],[.022,.355],[.016,.352]],30,...h),NV,'dr'+n,{mr:steel});
 add('dedge'+n,box([m*.004,CY,DZ+.0015],[.0032,DR-.012,.0135],.001),[[m>0?-.002:-.014,CY-DR,DZ-.02],[m>0?.014:.002,CY+DR,DZ+.03]],'#8c8f86','dr'+n,{h:.0062,mr:steel,noAO:1});
 // tick marks, thick at the quarters: no numbers
 const tk=[];for(let k=0;k<60;k++){const a=k/60*6.2832,x=Math.sin(a),y=Math.cos(a);if(k%30===0?(k===0?m<0:m>0):Math.sign(x)!==m)continue;const q=k%15===0?[.013,.036,.31]:k%5===0?[.0075,.026,.32]:[.0028,.008,.333],V=[],N=[],I=[],t=[-y*0+y,-x];const T=[y,-x],R=[x,y];const z0=DZ+.0155,z1=DZ+(k%5?.018:.024);for(const[s,e]of[[-1,-1],[1,-1],[1,1],[-1,1]])for(const z of[0,1]){const w=q[0]-(z?.0015:0),l=q[1]-(z?.0015:0);V.push([T[0]*w*s+R[0]*(q[2]+l*e),CY+T[1]*w*s+R[1]*(q[2]+l*e),z?z1:z0]);N.push(z?nz([T[0]*s*.5+R[0]*e*.5,T[1]*s*.5+R[1]*e*.5,1]):nz([T[0]*s+R[0]*e,T[1]*s+R[1]*e,.1]))}I.push(1,3,5,1,5,7);for(let e=0;e<4;e++){const a=e*2,b=((e+1)%4)*2;I.push(a,b,a+1,b,b+1,a+1)}tk.push(orient({V,N,I}))}
 raw('ticks'+n,join(...tk),NV,'dr'+n,{mr:[.1,.4],ao:1});
 raw('hinge'+n,join(...[1,-1].map(k=>lathe([m*(DR+.004),CY+k*.09-.03,DZ+.022],Yp,disc(.06,.014,.004),12))),BR,'dr'+n,{mr:brass})}
/* ---------- bells and striker ---------- */
for(const[n,m]of[['L',1],['R',-1]]){const a=nz([m*.5,1,0]),b=[m*.205,CY+.375,0],c=[0,1,2].map(k=>b[k]+a[k]*.1);B['be'+n]=['chest',b];
 raw('stalk'+n,lathe(b,a,[[0,.034],[.02,.03],[.028,.016],[.12,.016],[.124,.026],[.14,.026]],16),SD,'be'+n,{mr:steel});
 raw('bell'+n,lathe(c,a,[[.018,0],[.02,.13],[.0,.15],[-.008,.158],[-.004,.166],[.012,.166],[.03,.158],[.075,.148],[.115,.125],[.145,.09],[.16,.045],[.164,0]],44),'#dff2fb','be'+n,{mr:[.5,.12]});
 raw('bband'+n,lathe(c,a,[[.03,.157],[.031,.1625],[.052,.1575],[.053,.152]],44),GR,'be'+n,{mr:gloss});
 raw('bnut'+n,lathe([0,1,2].map(k=>c[k]+a[k]*.16),a,[[0,.03],[.016,.03],[.022,.02],[.028,.022],[.046,.018],[.056,.008],[.057,0]],14),OR,'be'+n,{mr:gloss})}
B.st=['chest',[0,CY+.42,0]];
raw('stbase',lathe([0,CY+.41,0],Yp,[[0,.062],[.018,.06],[.034,.046],[.04,.03],[.04,0]],24),SD,'chest',{mr:steel});
raw('strod',lathe([0,CY+.44,0],Yp,disc(.17,.0125,.003),12),ST,'st',{mr:chrome});
raw('sthead',lathe([-.056,CY+.625,0],Xp,[[0,0],[0,.034],[.01,.044],[.03,.046],[.042,.036],[.07,.036],[.082,.046],[.102,.044],[.112,.034],[.112,0]],20),OR,'st',{mr:gloss});
/* ---------- two stub feet, the spring cup, the spring, the wheel ---------- */
raw('stubs',both(lathe([.24,CY-.34,0],nz([.55,-1,0]),[[0,.05],[.05,.046],[.056,.056],[.094,.056],[.104,.044],[.106,0]],20)),SD,'chest',{mr:steel});raw('stubt',both(lathe([.24+.0512,CY-.34-.093,0],nz([.55,-1,0]),[[0,.044],[.004,.05],[.02,.046],[.026,0]],18)),NK,'chest',{mr:matt});
raw('cup',lathe([0,CY-.405,0],[0,-1,0],[[0,.15],[.01,.155],[.04,.15],[.05,.135],[.052,.09],[.02,.085],[.02,0]],32),SD,'chest',{mr:steel});
const nS=7;for(let k=0;k<nS;k++){const y=Q0+(Q1-Q0)*k/(nS-1);B['s'+k]=['hips',[0,y,0]];K['s'+k]=[[0,y,0],[0,y+1e-4,0],0]}
const coil=(at,len,R,r,turns,per=18,m=8)=>{const V=[],N=[],I=[],n=Math.round(turns*per);for(let k=0;k<=n;k++){const t=k/n,a=t*turns*6.2832,q=R*(typeof at==='function'?1:1),x=Math.cos(a),z=Math.sin(a),flat=Math.min(1,t*turns*1.0,(1-t)*turns*1.0),l=t*len;for(let j=0;j<m;j++){const h=j/m*6.2832,c=Math.cos(h),s=Math.sin(h);V.push(at(x*(q+r*c),l+r*s,z*(q+r*c)));const o=at(0,0,0);N.push(at(x*c,s,z*c).map((v,w)=>v-o[w]))}}for(let k=0;k<n;k++)for(let j=0;j<m;j++){const a=k*m+j,b=k*m+(j+1)%m;I.push(a,b,a+m,b,b+m,a+m)}return orient({V,N,I})};
raw('spring',coil((x,y,z)=>[x,Q0-.012+y,z],Q1-Q0+.03,.098,.0205,6.5),'#d9e6ec',[...Array(nS)].map((_,k)=>'s'+k),{k:30,mr:chrome,ao:.96});
// a soft core so the spring never looks empty: thin sleeves that slide
raw('core',lathe([0,Q0,0],Yp,[...Array(13)].map((_,k)=>[k*(Q1-Q0)/12,.03+(k%2)*.004]),14),SD,[...Array(nS)].map((_,k)=>'s'+k),{k:30,mr:steel,ao:.7});
B.fk=['hips',[0,W,0]];B.wh=['fk',[0,W,0]];
raw('fcup',lathe([0,Q0-.052,0],Yp,[[0,0],[0,.06],[.01,.1],[.022,.128],[.05,.13],[.056,.122],[.056,.085],[.03,.08],[.03,0]],32),SD,'fk',{mr:steel});
add('fork',mir(su(.02,cap([.052,Q0-.045,0],[.078,W+.06,0],.026),box([.08,W+.03,0],[.0125,.075,.03],.01),cyl([.08,W,0],.036,.0125,0,.004))),[[-.12,W-.06,-.06],[.12,Q0+.02,.06]],NV,'fk',{h:.0085,mr:steel});
raw('axle',both(lathe([.088,W,0],Xp,[[0,.026],[.012,.026],[.018,.018],[.024,.018],[.03,.008],[.031,0]],14)),BR,'fk',{mr:brass});
raw('tyre',lathe([0,W,0],Xp,[[-.034,.098],[-.05,.112],[-.052,.128],[-.04,.143],[-.018,.15],[.018,.15],[.04,.143],[.052,.128],[.05,.112],[.034,.098]],48),NK,'wh',{mr:[0,.72]});
raw('tread',join(...[...Array(20)].map((_,k)=>{const a=k/20*6.2832;return lathe([-.034,W+Math.cos(a)*.1475,Math.sin(a)*.1475],Xp,disc(.068,.008,.003),6)})),NV,'wh',{mr:[0,.72]});
raw('wrim',join(lathe([0,W,0],Xp,[[-.034,.1],[-.036,.092],[-.03,.082],[-.01,.078],[.01,.078],[.03,.082],[.036,.092],[.034,.1]],40),lathe([-.036,W,0],Xp,disc(.072,.03,.008),18)),GR,'wh',{mr:gloss});
raw('spokes',join(...[...Array(6)].map((_,k)=>{const a=k/6*6.2832;return lathe([0,W+Math.cos(a)*.02,Math.sin(a)*.02],[0,Math.cos(a),Math.sin(a)],[[0,.014],[.07,.009]],8)})),BE,'wh',{mr:steel});
/* ---------- the arms: telescopes that end in a clock's hands ---------- */
const SX=.445,L1=.27,L2=.3,SY=CY-.02,SZ=.02;
raw('sock',both(lathe([SX-.035,SY,SZ],Xp,[[0,.082],[.014,.082],[.024,.07],[.028,.05],[.028,0]],24)),SD,'chest',{mr:steel});
for(const[n,m]of[['L',1],['R',-1]]){const X=x=>[x*m,SY,SZ];B['ua'+n]=['chest',X(SX)];B['ub'+n]=['ua'+n,X(SX)];B['fa'+n]=['ua'+n,X(SX+L1)];B['fb'+n]=['fa'+n,X(SX+L1)];B['ha'+n]=['fa'+n,X(SX+L1+L2)];
 const rw=(q,g,c,b,x)=>raw(q+n,m>0?g:flip(g),c,b+n,x),O=X(0).map((v,k)=>k?v:0);
 rw('sball',lathe([SX-.052,SY,SZ],Xp,[[0,0],[.004,.022],[.018,.042],[.052,.054],[.086,.042],[.1,.022],[.104,0]],20),OR,'ua',{mr:gloss});
 rw('utube',lathe(O,Xp,[[SX+.03,.03],[SX+.034,.036],[SX+.21,.036],[SX+.212,.042],[SX+.236,.042],[SX+.24,.036],[SX+.24,.022]],20),NV,'ua',{mr:steel});
 rw('uring',lathe(O,Xp,[[SX+.21,.0365],[SX+.212,.0435],[SX+.236,.0435],[SX+.24,.036]],20),BR,'ua',{mr:brass});
 rw('urod',lathe(O,Xp,[[SX+.02,.022],[SX+.27,.022]],14),ST,'ub',{mr:chrome});
 const E=SX+L1;rw('elbow',lathe([E,SY-.044,SZ],Yp,[[0,0],[0,.034],[.008,.042],[.08,.042],[.088,.034],[.088,0]],20),OR,'fa',{mr:gloss});
 rw('ftube',lathe(O,Xp,[[E+.03,.026],[E+.034,.032],[E+.235,.028],[E+.237,.035],[E+.26,.035],[E+.264,.028],[E+.264,.018]],20),NV,'fa',{mr:steel});
 rw('fring',lathe(O,Xp,[[E+.235,.029],[E+.237,.0365],[E+.26,.0365],[E+.264,.029]],20),BR,'fa',{mr:brass});
 rw('frod',lathe(O,Xp,[[E+.02,.0175],[E+.3,.0175]],14),ST,'fb',{mr:chrome});
 // the tip: a ring, a collar and a spade, cut from flat plate like the hands of an old clock
 const H=E+L2,f0=q=>{const x=q[0]-H,y=q[1]-SY,z=q[2]-SZ,ring=Math.abs(Math.hypot(x-.085,y)-.052)-.0165,neck=Math.max(Math.abs(y)-.016,Math.abs(x-.16)-.05),k=Math.min(1,Math.max(0,(x-.17)/.16)),hw=k<=0?0:.088*Math.sin(Math.pow(k,.55)*3.1416),sp=Math.max(Math.abs(y)-hw,.17-x,x-.335)*.62,bk=Math.max(Math.abs(y)-.02,Math.abs(x-.012)-.03);const d=Math.min(ring,neck,sp,bk),t=.0165;const a=d+.008,c=Math.abs(z)-t+.008;return Math.min(Math.max(a,c),0)+Math.hypot(Math.max(a,0),Math.max(c,0))-.008};
 add('hand'+n,m>0?f0:q=>f0([-q[0],q[1],q[2]]),m>0?[[H-.03,SY-.1,SZ-.03],[H+.35,SY+.1,SZ+.03]]:[[-H-.35,SY-.1,SZ-.03],[-H+.03,SY+.1,SZ+.03]],OR,'ha'+n,{h:.0068,mr:gloss});
 rw('hjewel',join(...[1,-1].map(k=>lathe([H+.085,SY,SZ],[0,0,k],[[.0,.03],[.014,.03],[.022,.02],[.024,0]],16))),YE,'ha',{mr:[.2,.12],ao:1})}
/* ---------- the cuckoo ---------- */
const U=[0,1.25,-1.6],uu=(x,y,z)=>[U[0]+x,U[1]+y,U[2]+z];B.cu=['chest',U];B.cj=['cu',uu(0,-.01,.15)];
const feather=p=>.004*Math.max(0,Math.sin((p[1]-U[1])*95+Math.cos(Math.atan2(p[0]-U[0],p[2]-U[2])*9)*1.6));
const bird=su(.06,ell(uu(0,.06,.02),[.165,.16,.165]),ell(uu(0,-.1,-.05),[.135,.12,.16]));
add('bird',disp(bird,p=>p[2]>U[2]+.1?0:feather(p)),[uu(-.2,-.26,-.26),uu(.2,.26,.24)],p=>{const x=Math.abs(p[0]),y=p[1]-U[1],z=p[2]-U[2];return Math.hypot(x*1.1,(y+.1)*.95)<.105&&z>.0?'#ffe9c2':y<-.03?BM:BL},'cu',{h:.0105,mr:[0,.55]});
for(const m of[1,-1]){raw('ceye'+m,lathe(uu(m*.072,.1,.135),nz([m*.42,.1,1]),[[0,.06],[.022,.054],[.038,.036],[.045,.0]],22),'#ffffff','cu',{mr:[0,.2],ao:1});raw('cpup'+m,lathe(uu(m*.084,.1,.166),nz([m*.3,.0,1]),[[0,.028],[.012,.026],[.02,.012],[.022,0]],16),'#0e1020','cu',{mr:[0,.12],ao:1});raw('cgl'+m,lathe(uu(m*.076+.006,.114,.183),nz([.2,.2,1]),dome(.0085,.006),8),'#ffffff','cu',{mr:[0,.1,.5],ao:1});
 B['cw'+(m>0?'L':'R')]=['cu',uu(m*.14,-.02,-.04)];add('cwing'+m,(f=>f)(sis(.006,ell(uu(m*.17,-.06,-.09),[.034,.1,.15]),p=>-9)),[[U[0]+m*.17-.05,U[1]-.18,U[2]-.26],[U[0]+m*.17+.05,U[1]+.06,U[2]+.08]],p=>(p[2]-U[2])<-.13-.03*Math.sin(p[1]*90)?'#134f96':BM,'cw'+(m>0?'L':'R'),{h:.0105,mr:[0,.55]})}
raw('beakt',(()=>{const g=lathe(uu(0,.035,.155),[0,-.06,1],[[0,.078],[.04,.07],[.11,.046],[.17,.018],[.186,.0]],22);return orient({V:g.V.map(p=>[p[0],U[1]+.03+Math.max(-.006,(p[1]-U[1]-.03)*.95),p[2]]),N:g.N.map(q=>q[1]<-.55?[0,-1,0]:q),I:g.I})})(),'#ffa726','cu',{mr:gloss,ao:1});
raw('beakb',(()=>{const g=lathe(uu(0,.02,.15),[0,-.04,1],[[0,.068],[.04,.06],[.1,.036],[.142,.012],[.152,.0]],22);return orient({V:g.V.map(p=>[p[0],U[1]+.02+Math.min(.006,(p[1]-U[1]-.02)*.62),p[2]]),N:g.N.map(q=>q[1]>.55?[0,1,0]:q),I:g.I})})(),'#f07f1a','cj',{mr:gloss,ao:1});
for(let k=0;k<3;k++)P.push({n:'crest'+k,raw:S.blade([uu((k-1)*.012,.2,.02),uu((k-1)*.045,.27,-.0),uu((k-1)*.08,.33-Math.abs(k-1)*.03,-.05),uu((k-1)*.1,.36-Math.abs(k-1)*.05,-.12)],.026,.014,[0,0,1]),b:'cu',ao:1,mr:[0,.5],c:k===1?OR:YE});
for(let k=0;k<3;k++)P.push({n:'tail'+k,raw:S.blade([uu((k-1)*.03,-.09,-.17),uu((k-1)*.07,-.07,-.27),uu((k-1)*.11,-.03,-.36)],.04,.012,[0,1,0]),b:'cu',ao:1,mr:[0,.5],c:k===1?BL:BM});
raw('cbase',lathe(uu(0,-.05,-.19),[0,0,-1],[[0,.05],[.03,.075],[.05,.075],[.055,.06],[.055,0]],22),SD,'cu',{mr:steel});
const nC=7;for(let k=0;k<nC;k++){const c=[0,2.2+k*.09,-1.6];B['c'+k]=['chest',c];K['c'+k]=[c,[0,c[1]+1e-4,-1.6],0]}
raw('cspring',coil((x,y,z)=>[x,2.2+y,z-1.6],.54,.062,.0135,11,14,7),'#f2d27a',[...Array(nC)].map((_,k)=>'c'+k),{k:30,mr:brass,ao:1});
/* ---------- his face, half on each door ---------- */
const dec=[['eyeL','drL',.118],['eyeR','drR',-.118]].map(([n,b,x])=>({n,b,f:face,c:[x,CY+.085,.3],s:[.225,.27],nx:4,ny:4})).concat([['mouthL','drL',.1],['mouthR','drR',-.1]].map(([n,b,x])=>({n,b,f:face,c:[x,CY-.125,.3],s:[.2,.21],nx:4,ny:4})));
require('./bake')('bob',{bones:B,skin:K,parts:P,decals:dec,pts:{hc:[0,CY,0]}});
