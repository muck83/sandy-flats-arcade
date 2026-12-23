// Moss Mere, the Pond Tortoise: a jewel of a shell on four pillars, a long neck and a beard of moss
const S=require('./sdf'),{sis,mir,u,su,sub,i,off,cap,sph,ell,box,tor,cyl,pl,rot,disp}=S;
const L=Math.hypot,P=[],B={},K={};
const add=(n,f,bx,c,b,x={})=>P.push(Object.assign({n,f,box:bx,c,b},x));
const hx=q=>typeof q==='string'?[16,8,0].map(s=>(parseInt(q.slice(1),16)>>s&255)/255):q;
const mix=(a,b,t)=>{t=t<0?0:t>1?1:t;a=hx(a);b=hx(b);return a.map((v,k)=>v+(b[k]-v)*t)};
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const SK='#97cc5e',SD='#4f8a3c',SP='#d9efa0',GO='#ffcf55',HO='#ffe9b0',DK='#10241a',gold=[.74,.27],skin=[0,.5,0,.9];
// ---- bones. The neck is a curve from inside the shell to the head; cast/moss.js bends the same curve
const bez=(q,a)=>{const m=1-q;return[0,1,2].map(k=>m*m*m*a[0][k]+3*m*m*q*a[1][k]+3*m*q*q*a[2][k]+q*q*q*a[3][k])};
const NP=[[0,.66,.3],[0,.62,.74],[0,.9,.92],[0,1.32,.98]],NN=6,nb=[];for(let k=0;k<NN;k++)nb.push(bez(k/NN,NP));
const hd=NP[3],hc=[0,hd[1]+.09,hd[2]+.07];
Object.assign(B,{hips:[null,[0,.8,-.05]],spine:['hips',[0,.8,.05]],chest:['spine',[0,.97,.42]],neck:['hips',nb[0]]});
for(let k=1;k<NN;k++)B['n'+k]=[k===1?'neck':'n'+(k-1),nb[k]];B.head=['n'+(NN-1),hd];B.jaw=['head',[0,hc[1]-.05,hc[2]+.0]];B.lily=['hips',[0,1.4,-.2]];B.beard=['jaw',[0,hc[1]-.13,hc[2]+.1]];B.brL=['head',[.09,hc[1]+.1,hc[2]+.09]];B.brR=['head',[-.09,hc[1]+.1,hc[2]+.09]];
for(let k=0;k<NN;k++)K[k?'n'+k:'neck']=[nb[k],nb[k+1]||hd,.09];K.head=[hd,hc,.13];
const leg={sh:[.36,.62,.37],el:[.43,.36,.41],wr:[.43,.1,.42],hp:[.36,.62,-.45],kn:[.42,.36,-.47],hk:[.42,.1,-.49]};
for(const[s,m]of[['L',1],['R',-1]]){const f=p=>[p[0]*m,p[1],p[2]],g=leg;Object.assign(B,{['ua'+s]:['hips',f(g.sh)],['fa'+s]:['ua'+s,f(g.el)],['ha'+s]:['fa'+s,f(g.wr)],['th'+s]:['hips',f(g.hp)],['sh'+s]:['th'+s,f(g.kn)],['ft'+s]:['sh'+s,f(g.hk)]});
 Object.assign(K,{['ua'+s]:[f(g.sh),f(g.el),.1],['fa'+s]:[f(g.el),f(g.wr),.1],['ha'+s]:[f(g.wr),f([g.wr[0],.02,g.wr[2]+.05]),.1],['th'+s]:[f(g.hp),f(g.kn),.1],['sh'+s]:[f(g.kn),f(g.hk),.1],['ft'+s]:[f(g.hk),f([g.hk[0],.02,g.hk[2]+.05]),.1]})}
B.t0=['hips',[0,.6,-.74]];B.t1=['t0',[0,.53,-.86]];K.t0=[[0,.6,-.74],[0,.53,-.86],.05];K.t1=[[0,.53,-.86],[0,.43,-.98],.03];
// ---- the shell: thirteen plates, each a low jewel with growth rings and gold rays
const c0=[0,.72,-.05],R=[.62,.73,.77];
const plate=[];for(const[t,w]of[[.0,0],[.43,0],[.86,0],[1.25,0],[-.43,0],[-.86,0],[-1.25,0]])plate.push([0,Math.cos(t),Math.sin(t)]);
for(const s of[1,-1]){for(const t of[-.66,-.22,.22,.66])plate.push([s*.74,.62,t*1.12]);for(const t of[-1.12,-.68,-.24,.24,.68,1.12])plate.push([s*Math.cos(t)*1.0,.17,Math.sin(t)*1.0])}
const pn=plate.map(v=>{const l=L(...v);return v.map(x=>x/l)});
const nm=a=>{const l=L(...a)||1;return a.map(x=>x/l)},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const idx=d=>{let a=9,ai=0;for(let k=0;k<pn.length;k++){const q=pn[k],e=(d[0]-q[0])**2+(d[1]-q[1])**2+(d[2]-q[2])**2;if(e<a){a=e;ai=k}}return ai};
// each plate is a fan from its heart to its own edge, in terraces, so the rings and the gold star are crisp
const TR=[[0,.082],[.1,.083],[.17,.081],[.19,.073],[.36,.069],[.39,.06],[.55,.055],[.58,.046],[.72,.04],[.75,.03],[.87,.02],[.93,.004],[.965,-.006],[1,-.004]],SPK=48,pV=[],pI=[],pC=[],pM=[];
pn.forEach((q,pi)=>{const t=nm(Math.abs(q[1])>.92?cr([1,0,0],q):cr([0,1,0],q)),w=cr(q,t),bs=pV.length,rb=[];
 for(let k=0;k<SPK;k++){const a=k/SPK*6.28318,u=[0,1,2].map(e=>t[e]*Math.cos(a)+w[e]*Math.sin(a)),at=x=>[0,1,2].map(e=>q[e]*Math.cos(x)+u[e]*Math.sin(x));let lo=0,hi=.02;while(hi<1.4&&idx(at(hi))===pi&&at(hi)[1]>-.04)hi+=.02;lo=hi-.02;for(let n=0;n<12;n++){const m=(lo+hi)/2;idx(at(m))===pi&&at(m)[1]>-.04?lo=m:hi=m}rb.push([hi,at])}
 TR.forEach(([u,h],ri)=>{for(let k=0;k<SPK;k++){const[b,at]=rb[k],d=at(b*u),n=nm([d[0]/R[0],d[1]/R[1],d[2]/R[2]]),z=h*(.55+.45*Math.min(1,b/.33))*.8;pV.push([c0[0]+d[0]*R[0]+n[0]*z,c0[1]+d[1]*R[1]+n[1]*z,c0[2]+d[2]*R[2]+n[2]*z]);
  const ray=k%6===0,half=k%12===6;let c=u<.18?GO:[,,,,'#6cf0a0','#0f6a48','#35cf80','#0b5a3e','#1fae6c','#084a33','#158a58','#063d2b',GO,GO][ri]||'#0a4a35',m=[.1,.17];if(u<.18||ri>=12)m=gold;if(ray&&ri>2&&ri<11&&!(half&&ri<7)){c=ri<7?GO:mix(GO,'#b9e04e',(ri-6)*.2);m=[.5,.25]}pC.push(c);pM.push(m)}});
 for(let g=0;g<TR.length-1;g++)for(let k=0;k<SPK;k++){const a=bs+g*SPK+k,b=bs+g*SPK+(k+1)%SPK;pI.push(a,b,a+SPK,b,b+SPK,a+SPK)}});
const pN=pV.map(()=>[0,0,0]);for(let k=0;k<pI.length;k+=3){const[a,b,c]=[pV[pI[k]],pV[pI[k+1]],pV[pI[k+2]]],g=cr(b.map((x,e)=>x-a[e]),c.map((x,e)=>x-a[e]));for(let e=0;e<3;e++)for(let q=0;q<3;q++)pN[pI[k+e]][q]+=g[q]}
{let sg=0;for(let k=0;k<pV.length;k+=7)for(let e=0;e<3;e++)sg+=pN[k][e]*(pV[k][e]-c0[e]);if(sg<0){for(let k=0;k<pI.length;k+=3){const t=pI[k];pI[k]=pI[k+1];pI[k+1]=t}for(const n of pN)for(let e=0;e<3;e++)n[e]*=-1}}
pN.forEach((n,k)=>{if(L(...n)<1e-9)for(let e=0;e<3;e++)n[e]=(pV[k][e]-c0[e])/R[e]});for(let k=0;k<pV.length;k+=TR.length*SPK){const q=pn[k/(TR.length*SPK)],n=nm(q.map((x,e)=>x/R[e]));for(let e=0;e<SPK;e++)pN[k+e]=n}
const mp=new Map(pV.map((v,k)=>[v,k]));P.push({n:'shell',raw:{V:pV,I:pI,N:pN.map(nm)},c:v=>pC[mp.get(v)],mr:v=>pM[mp.get(v)],b:'hips',ao:1});
// the gold rim: a rolled lip with a jade stone on every other plate, arched over the neck
const el2=(p,a,b)=>{const q=L(p[0]/a,(p[2]+.05)/b)||1e-6;return(q-1)*q/L(p[0]/(a*a),(p[2]+.05)/(b*b))},rimY=p=>.715+.085*Math.exp(-(((p[0])/.24)**2))*ss(.3,.8,p[2])+.035*Math.exp(-(((p[0])/.2)**2))*ss(-.4,-.8,p[2]);
const ang=p=>Math.atan2(p[0]/.68,(p[2]+.05)/.83),NR=26;
const rim=p=>{const a=ang(p),r=el2(p,.665,.815),y=p[1]-rimY(p)+Math.max(0,r)*.35,s=Math.abs(Math.sin(a*NR/2));return(L(Math.max(0,Math.abs(r)-.035),y*1.15)-.04-.011*Math.pow(s,.6)+.004*Math.exp(-((y/.008)**2)))*.8};
add('rim',rim,[[-.8,.62,-1.0],[.8,.9,.9]],(p,n)=>Math.abs(Math.sin(ang(p)*NR/2))<.13?'#a86a18':GO,'hips',{h:.0148,mr:gold});
const gems=[];for(let k=0;k<NR;k+=2){const a=(k+.5)/NR*6.28318,x=Math.sin(a)*.738,z=Math.cos(a)*.888-.05;gems.push(ell([x,rimY([x,0,z])+.004,z],[.026,.02,.026]))}
add('gems',u(...gems),[[-.8,.66,-.98],[.8,.86,.88]],'#6dffb0','hips',{h:.0085,mr:[.1,.08,.55],ao:1});
// the under-shell, with real doorways for the neck and the legs, dark inside
const door=su(.02,ell([0,.655,.74],[.235,.145,.42]),mir(ell([.5,.585,.44],[.25,.165,.25])),mir(ell([.5,.585,-.52],[.24,.165,.24])),ell([0,.62,-.86],[.13,.1,.25]));
const under=sub(su(.05,ell([0,.6,-.05],[.6,.15,.75]),ell([0,.64,-.05],[.625,.13,.78])),door,.03);
const pp=p=>{const z=p[2]+.05;return Math.min(Math.abs(p[0]),Math.abs(z-.0),Math.abs(z-.34),Math.abs(z+.34))};
add('under',disp(under,p=>p[1]<.56?.008*ss(.018,.004,pp(p)):0),[[-.7,.42,-.9],[.7,.8,.8]],(p,n)=>door(p)<.008?mix('#0a1710','#2a4a2c',ss(-.02,.008,door(p))*.6+.2*ss(.4,-.6,n[1])):door(p)<.034&&p[1]<.66?'#8a6a24':pp(p)<.013&&p[1]<.56?'#9a6a22':mix(HO,'#e8b95a',ss(.62,.48,p[1])*.5+.25*ss(.05,.2,pp(p))),'hips',{h:.0185,mr:p=>door(p)<.012?[0,1]:[.05,.45]});
// ---- moss and a water lily on his back
const tuft=(pts,w,t,up,c,b,n=9,m=8)=>P.push({n:'lk',raw:S.blade(pts,w,t,up,n,m),c,b,mr:[0,.75,0,.4],ao:1});
const on=(x,z,o=0)=>{const q=1-(x/R[0])**2-((z+.05)/R[2])**2;return[x,c0[1]+R[1]*Math.sqrt(Math.max(0,q))*1.0+o,z]};
const pat=[[.07,-.27,.13],[-.09,-.22,.12],[0,-.3,.12],[.15,-.13,.08],[-.17,-.29,.07],[.02,-.09,.09]].map(([x,z,r])=>{const c=on(x,z,.02);return ell(c,[r,.036,r])});
add('mossy',disp(su(.05,...pat),p=>-.01*(Math.sin(p[0]*95+Math.sin(p[2]*60))*Math.sin(p[2]*90)+.6*Math.sin(p[1]*120))),[[-.4,1.15,-.66],[.4,1.52,.02]],(p,n)=>mix('#2c6b22','#9bd440',ss(.1,1,n[1])*(.6+.4*Math.sin(p[0]*70)*Math.sin(p[2]*70))),'hips',{h:.0145,mr:[0,.9]});
const lc=on(0,-.2,.055);B.lily[1]=[lc[0],lc[1]-.02,lc[2]];
for(const[n,r,h,w,o,cc]of[[8,.2,.045,.08,0,['#ff6fa6','#ffd0e4']],[7,.15,.1,.066,.4,['#ff86b6','#ffe6f0']],[5,.085,.14,.05,.1,['#ffa8cc','#ffffff']]])for(let k=0;k<n;k++){const a=k/n*6.28318+o,x=Math.sin(a),z=Math.cos(a);tuft([[lc[0]+x*.01,lc[1],lc[2]+z*.01],[lc[0]+x*r*.5,lc[1]+h*.25,lc[2]+z*r*.5],[lc[0]+x*r*.9,lc[1]+h*.7,lc[2]+z*r*.9],[lc[0]+x*r*1.02,lc[1]+h*1.2,lc[2]+z*r*1.02]],w,.016,[x*.2,1,z*.2],p=>mix(cc[0],cc[1],ss(r*.2,r,L(p[0]-lc[0],p[2]-lc[2]))),'lily')}
add('heart',ell([lc[0],lc[1]+.04,lc[2]],[.03,.035,.03]),[[-.06,lc[1]-.02,lc[2]-.06],[.06,lc[1]+.1,lc[2]+.06]],'#ffd23e','lily',{h:.008,mr:[0,.5,.3]});
add('pad',i(cyl([lc[0],lc[1]-.004,lc[2]],.19,.011,1,.009),p=>-(Math.abs(Math.atan2(p[0]-lc[0]-.0,p[2]-lc[2]-.02))-.22)*.08),[[-.21,lc[1]-.04,lc[2]-.21],[.21,lc[1]+.04,lc[2]+.21]],p=>Math.abs(Math.sin(Math.atan2(p[0]-lc[0],p[2]-lc[2])*5))<.12?'#bff07a':'#4fae3c','lily',{h:.0115,mr:[0,.35]});
// ---- neck: folds of old skin
const near=p=>{let bd=9,bt=0;for(let k=0;k<=24;k++){const q=nbz[k],e=L(p[0]-q[0],p[1]-q[1],p[2]-q[2]);if(e<bd){bd=e;bt=k}}const a=nbz[Math.max(0,bt-1)],b=nbz[Math.min(24,bt+1)],d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=d[0]*d[0]+d[1]*d[1]+d[2]*d[2],t=Math.max(0,Math.min(1,((p[0]-a[0])*d[0]+(p[1]-a[1])*d[1]+(p[2]-a[2])*d[2])/l)),q=[a[0]+d[0]*t,a[1]+d[1]*t,a[2]+d[2]*t];return[L(p[0]-q[0],p[1]-q[1],p[2]-q[2]),(Math.max(0,bt-1)+t*(Math.min(24,bt+1)-Math.max(0,bt-1)))/24]},nbz=Array.from({length:25},(_,k)=>bez(k/24,NP));
const nf=p=>{const[d,t]=near(p),r=.128-.034*ss(0,.75,t);return(d-r+.0075*Math.pow(Math.abs(Math.sin(t*34+p[0]*6)),6)*(1-.4*t))*.9};
add('neck',nf,[[-.17,.48,.14],[.17,1.44,1.14]],(p,n)=>{const[d,t]=near(p),f=Math.abs(Math.sin(t*34+p[0]*6));let c=mix(SK,SP,ss(.1,.7,n[2]*.7-n[1]*.7)*.8);c=mix(c,SD,ss(.8,.98,f)*.55);if(n[1]>.0&&Math.sin(p[0]*60+t*40)*Math.sin(t*70-p[0]*40)>.5)c=mix(c,SD,.45);return mix(c,DK,ss(.42,.34,p[2]))},['neck','n1','n2','n3','n4','n5','head'],{h:.0125,k:34,mr:skin});
// ---- head: a broad blunt skull, heavy brows, a horn beak that turns down at the corners
const H=(x,y,z)=>[x,hc[1]+y,hc[2]+z];
const skull=su(.06,ell(H(0,.025,-.01),[.155,.135,.175]),mir(ell(H(.095,-.035,.02),[.075,.08,.11])),ell(H(0,-.012,.13),[.118,.085,.125]),ell(H(0,-.045,.225),[.05,.045,.04]),cap(hd,H(0,-.02,-.05),.09,.12));
const lid=mir(su(.02,ell(H(.095,.075,.085),[.075,.034,.07]),cap(H(.04,.09,.13),H(.16,.075,.04),.026,.022)));
const mouthY=(x,z)=>-.052-.03*ss(.05,.13,Math.abs(x))+.02*ss(.1,.24,z)-.0;
const cutU=p=>-(p[1]-hc[1]-mouthY(p[0],p[2]-hc[2])+.034*Math.exp(-((p[0]/.034)**2))*ss(.2,.235,p[2]-hc[2])),sock=mir(ell(H(.105,.025,.155),[.05,.042,.05]));
const face=i(sub(su(.025,skull,lid),sock,.02),su(.02,cutU,p=>(p[2]-hc[2])-.0));
const scal=p=>{const y=p[1]-hc[1],z=p[2]-hc[2];if(y<.06||z>.12)return 0;return-.004*Math.max(0,Math.sin(p[0]*62)*Math.sin(z*58+.6)+.1)};
add('face',disp(face,scal),[[-.24,hc[1]-.2,hc[2]-.24],[.24,hc[1]+.2,hc[2]+.28]],(p,n)=>{const x=Math.abs(p[0]),y=p[1]-hc[1],z=p[2]-hc[2];if(z>.02&&cutU(p)>-.004&&n[1]<-.7&&x<.1)return'#5a3a14';if(z>.2&&x<.045&&L(x-.026,y-.005)<.0085)return'#2c4a22';const hb=z-.135-Math.max(0,y+.02)*1.4-x*.12;if(hb>0)return hb<.007?'#6d5a1e':mix('#e9c75c','#a87a26',ss(-.02,-.075,y));let c=mix(SK,SP,ss(.02,-.08,y)*.7);if(lid(p)<.006)c=mix(c,SD,.55);if(y>.05&&z<.14&&Math.sin(p[0]*62)*Math.sin(z*58+.6)>.35)c=mix(c,SD,.6);if(z<.05&&Math.abs(y+.01-.12*Math.max(0,-z))<.014&&x>.1)c=mix(c,'#e8c94a',.8);return c},'head',{h:.008,mr:skin});
const jw=su(.03,ell(H(0,-.085,.09),[.092,.045,.125]),mir(ell(H(.08,-.085,-.0),[.055,.05,.08])));
const jawF=i(sub(jw,ell(H(0,-.05,.1),[.07,.035,.11]),.01),p=>p[1]-hc[1]-mouthY(p[0],p[2]-hc[2])+.006);
add('jaw',jawF,[[-.17,hc[1]-.17,hc[2]-.11],[.17,hc[1]-.02,hc[2]+.27]],(p,n)=>{const z=p[2]-hc[2];if(n[1]>.2&&ell(H(0,-.05,.1),[.078,.045,.118])(p)<0)return'#4a1624';return z>.12?mix('#6d5a1e','#d9b04a',ss(.12,.135,z)):mix(SP,SK,.4)},'jaw',{h:.0072,mr:skin});
add('maw',ell(H(0,-.055,.06),[.08,.022,.11]),[[-.1,hc[1]-.1,hc[2]-.07],[.1,hc[1]-.02,hc[2]+.19]],'#3a0f1c','head',{h:.012,noAO:1,ao:.7});
add('tongue',ell(H(0,-.078,.09),[.042,.014,.09]),[[-.06,hc[1]-.11,hc[2]-.02],[.06,hc[1]-.05,hc[2]+.2]],'#ff8f9a','jaw',{h:.009,mr:[0,.3,0,.6],noAO:1,ao:.95});
const ball=mir(sph(H(.098,.03,.095),.062));add('ball',ball,[[-.18,hc[1]-.05,hc[2]+.01],[.18,hc[1]+.11,hc[2]+.18]],'#fffbe8','head',{h:.0075,mr:[0,.2],noAO:1});
// brows and beard of moss
const mc=(y0,y1)=>p=>mix('#3c7a2a','#b4e04e',ss(y0,y1,p[1]));
for(const s of[1,-1])for(const[a,b2,c]of[[.02,.1,.0],[.055,.125,.01],[.09,.12,.0],[.125,.1,-.02],[.15,.075,-.045]])tuft([H(s*a,.085,.13+c-a*.35),H(s*(a+.02),.115,.16+c-a*.35),H(s*(a+.052),b2+.02,.165+c-a*.4),H(s*(a+.095),b2-.01,.14+c-a*.5)],.03,.018,[0,0,1],mc(hc[1]+.08,hc[1]+.15),s>0?'brL':'brR');
for(const[x,z,l]of[[0,.17,.25],[.04,.155,.2],[-.04,.155,.2],[.075,.12,.15],[-.075,.12,.15],[.02,.11,.23],[-.02,.11,.23]])tuft([H(x,-.11,z),H(x*1.25,-.15,z+.03),H(x*1.2,-.11-l*.6,z+.03),H(x*.7,-.11-l,z-.02)],.036,.024,[0,0,1],p=>mix('#b4e04e','#3c7a2a',ss(hc[1]-.12,hc[1]-.32,p[1])),'beard',10);
// ---- legs: pillars with scales in front, gold nails and a jade anklet
const warts=p=>{const y=p[1]*34,a=(p[0]+p[2])*30,b=(p[0]-p[2])*30;return-.0065*Math.max(0,Math.sin(a+Math.floor(0))*Math.sin(y)*.9+.1)-.003*Math.max(0,Math.sin(b*1.3)*Math.sin(y*1.7))};
const mkL=(a,b,c,z)=>su(.05,sph(a,.12),cap(a,b,.125,.118),cap(b,[c[0],.12,c[2]],.118,.112),cyl([c[0],.06,c[2]+.01],.135,.062,1,.045));
const legF=mkL(leg.sh,leg.el,leg.wr),legB=mkL(leg.hp,leg.kn,leg.hk);
const lc2=(p,n)=>{const w=warts(p);let c=mix(SK,SD,ss(-.003,-.006,w)*.75);c=mix(c,SP,ss(.3,.05,p[1])*.35);return mix(c,DK,ss(.56,.66,p[1]))};
add('legF',i(disp(mir(legF),warts),p=>.004-p[1],p=>p[1]-.72),[[-.62,-.01,.2],[.62,.74,.62]],lc2,['uaL','uaR','faL','faR','haL','haR'],{h:.0158,k:22,mr:skin});
add('legB',i(disp(mir(legB),warts),p=>.004-p[1],p=>p[1]-.72),[[-.62,-.01,-.68],[.62,.74,-.28]],lc2,['thL','thR','shL','shR','ftL','ftR'],{h:.0158,k:22,mr:skin});
const nails=c=>mir(u(...[-.95,-.32,.32,.95].map(a=>{const x=c[0]+Math.sin(a)*.128,z=c[2]+.01+Math.cos(a)*.128;return i(ell([x,.034,z],[.032,.042,.032]),p=>.004-p[1])})));
add('nailF',nails(leg.wr),[[-.62,-.01,.4],[.62,.09,.62]],GO,['haL','haR'],{h:.0082,mr:[.3,.3]});add('nailB',nails(leg.hk),[[-.62,-.01,-.5],[.62,.09,-.28]],GO,['ftL','ftR'],{h:.0082,mr:[.3,.3]});
const an=[leg.wr[0],.205,leg.wr[2]-.002],anf=mir(sis(.006,cyl(an,.137,.03,1,.012),p=>-cyl(an,.112,.1)(p)));
add('anklet',disp(anf,p=>.003*Math.cos(Math.atan2(Math.abs(p[0])-an[0],p[2]-an[2])*16)),[[-.62,.15,.24],[.62,.26,.6]],GO,['faL','faR'],{h:.0085,mr:gold});
add('ajade',mir(u(ell([an[0],an[1],an[2]+.138],[.026,.022,.014]),ell([an[0]+.138,an[1],an[2]],[.014,.022,.026]))),[[-.62,.16,.36],[.62,.25,.6]],'#6dffb0',['faL','faR'],{h:.0068,mr:[.1,.08,.5],ao:1});
add('tail',su(.03,cap([0,.6,-.7],[0,.53,-.86],.07,.045),cap([0,.53,-.86],[0,.43,-.98],.045,.012)),[[-.1,.38,-1.02],[.1,.7,-.6]],(p)=>mix(SK,DK,ss(-.74,-.66,p[2])),['t0','t1'],{h:.0115,mr:skin});
// ---- drawn eyes
const ed=u(face,ball),dec=[['eyeL',1],['eyeR',-1]].map(([n,x])=>({n,b:'head',f:ed,c:[x*.1,hc[1]+.034,hc[2]+.34],s:[.128,.128],nx:18,ny:18,lift:.003}));
require('./bake')('moss',{bones:B,skin:K,parts:P,decals:dec,pts:{hc,NP}});
