// Bram Bellow, the Choir Lion: four legs, a barrel chest, and a mane like the sun
const S=require('./sdf'),{sis,mir,u,su,sub,i,off,cap,sph,ell,box,tor,cyl,pl,rot,disp}=S;
const L=Math.hypot,P=[],B={},K={};
const add=(n,f,bx,c,b,x={})=>P.push(Object.assign({n,f,box:bx,c,b},x));
const mix=(a,b,t)=>{t=t<0?0:t>1?1:t;const h=q=>typeof q==='string'?[16,8,0].map(s=>(parseInt(q.slice(1),16)>>s&255)/255):q;a=h(a);b=h(b);return a.map((v,k)=>v+(b[k]-v)*t)};
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const FU='#f2a93f',FD='#c06a24',CR='#ffe6b4',PL='#5a1a2c',GO='#ffc24a',gold=[.72,.28],fur=[0,.62,0,.8];
// ---- bones
const J={hips:[0,.98,-.52],spine:[0,.98,-.22],chest:[0,1,.1],neck:[0,1.14,.4],head:[0,1.36,.6]};
Object.assign(B,{hips:[null,J.hips],spine:['hips',J.spine],chest:['spine',J.chest],neck:['chest',J.neck],head:['neck',J.head],jaw:['head',[0,1.37,.74]],bow:['chest',[0,1.05,.6]],
 earL:['head',[.17,1.6,.7]],earR:['head',[-.17,1.6,.7]]});
Object.assign(K,{hips:[[0,.97,-.6],J.spine,.2],spine:[J.spine,J.chest,.22],chest:[J.chest,[0,1.02,.36],.3],neck:[[0,1.16,.42],[0,1.34,.58],.17],head:[J.head,[0,1.42,.8],.17]});
const hc=[0,1.45,.75],leg={sh:[.2,1,.3],el:[.235,.62,.17],wr:[.215,.17,.25],hp:[.18,.93,-.5],kn:[.235,.6,-.36],hk:[.215,.31,-.68],pw:[.215,.09,-.63]};
for(const[s,m]of[['L',1],['R',-1]]){const f=p=>[p[0]*m,p[1],p[2]],g=leg;
 Object.assign(B,{['ua'+s]:['chest',f(g.sh)],['fa'+s]:['ua'+s,f(g.el)],['ha'+s]:['fa'+s,f(g.wr)],['th'+s]:['hips',f(g.hp)],['sh'+s]:['th'+s,f(g.kn)],['ft'+s]:['sh'+s,f(g.hk)],['pw'+s]:['ft'+s,f(g.pw)]});
 Object.assign(K,{['ua'+s]:[f(g.sh),f(g.el),.11],['fa'+s]:[f(g.el),f(g.wr),.07],['ha'+s]:[f(g.wr),f([.215,.06,.4]),.07],['th'+s]:[f(g.hp),f(g.kn),.12],['sh'+s]:[f(g.kn),f(g.hk),.065],['ft'+s]:[f(g.hk),f(g.pw),.05],['pw'+s]:[f(g.pw),f([.215,.06,-.48]),.07]})}
// ---- body: a deep barrel chest, a tucked waist, strong haunches, all one skin
const {sh,el,wr,hp,kn,hk,pw}=leg,v=(a,b,t)=>a.map((c,k)=>c+(b[k]-c)*t);
const trunk=su(.12,ell([0,1.0,.2],[.325,.37,.38]),ell([0,1.02,-.16],[.215,.225,.34]),ell([0,.99,-.5],[.215,.24,.25]),cap([0,1.16,.32],[0,1.38,.58],.25,.19),ell([0,.87,.4],[.19,.2,.17]));
const fl=su(.05,ell([.225,.98,.27],[.115,.21,.165]),cap(sh,el,.118,.085),cap(el,v(el,wr,.4),.08,.079),cap(v(el,wr,.35),wr,.079,.062),ell([.25,.8,.27],[.075,.13,.08]),ell([.235,.63,.115],[.052,.075,.06]));
const hl=su(.05,ell([.17,.88,-.47],[.125,.22,.2]),cap(hp,kn,.145,.1),cap(kn,v(kn,hk,.5),.095,.068),cap(v(kn,hk,.5),hk,.068,.05),ell([.235,.62,-.33],[.07,.085,.065]),cap(hk,pw,.052,.058),sph([.215,.32,-.7],.05));
const tail0=cap([0,1.08,-.7],[0,1.07,-.86],.062,.04);
const body=su(.05,trunk,mir(fl),mir(hl),tail0);
// ribs and shoulder muscle, lightly engraved; short fur tufts behind the elbows and hocks
const eng=p=>{const x=Math.abs(p[0]);let d=0;if(p[2]>-.2&&p[2]<.1&&x>.1&&p[1]>.8&&p[1]<1.14)d+=.0045*Math.max(0,Math.sin((p[2]+(1-p[1])*.35)*62)-.35);const q=L((p[1]-.96)/.24,(p[2]-.27)/.19);if(x>.2)d+=.006*Math.exp(-(((q-1)*9)**2));const r=L((p[1]-.84)/.24,(p[2]+.45)/.22);if(x>.17&&p[1]>.62)d+=.005*Math.exp(-(((r-1)*9)**2));return d+.0012*Math.sin(p[2]*70+Math.sin(p[1]*30)*2)*Math.sin(p[1]*55)};
add('body',i(disp(body,eng),i(p=>.17-p[1],p=>1.3-p[1]-(1.02-p[2])*9)),[[-.42,.15,-.92],[.42,1.62,.78]],(p,n)=>{const x=Math.abs(p[0]);let c=mix(FU,FD,ss(1.12,1.36,p[1]-Math.abs(p[2]+.2)*.1)*.75+.18*ss(.1,-.9,p[2]));const be=ss(-.25,-.75,n[1])*ss(.17,.05,x)*ss(.0,.22,p[2]);c=mix(c,CR,Math.max(be,ss(.3,.5,n[2])*ss(.2,.08,x)*ss(.3,.42,p[2])*ss(.7,.8,p[1])));if(p[1]<.6&&x>.1)c=mix(c,CR,ss(.45,.2,p[1])*.35);return c},
 ['hips','spine','chest','neck','uaL','uaR','faL','faR','thL','thR','shL','shR','ftL','ftR'],{h:.0155,k:24,mr:fur});
// ---- paws: broad, four round toes, soft pads underneath
const paw=(c,s)=>{const[x,,z]=c,t=[];for(let k=0;k<4;k++){const a=(k-1.5),e=Math.abs(a)>1?-.028:0;t.push(su(.012,ell([x+a*.05*s,.052,z+.125*s+e],[.031*s,.045,.05*s]),ell([x+a*.052*s,.038,z+.155*s+e],[.028*s,.034,.03*s])))}
 return su(.016,su(.05,ell([x,.075,z+.035],[.098*s,.07,.105*s]),ell([x,.12,z-.015],[.075*s,.085,.075*s])),u(...t))};
const pc=(z)=>(p,n)=>{if(n[1]<-.55&&p[1]<.03)return'#7a3b2c';return mix(FU,CR,ss(z+.05,z+.15,p[2])*.55)};
const flat=f=>i(f,p=>.004-p[1]);
add('pawF',flat(mir(su(.02,paw([wr[0],0,wr[2]+.0],1.08),cap([wr[0],.13,wr[2]],[wr[0],.2,wr[2]],.066,.064)))),[[-.36,-.01,.1],[.36,.24,.48]],pc(wr[2]),['haL','haR'],{h:.0088,mr:fur});
add('pawH',flat(mir(su(.02,paw([pw[0],0,pw[2]-.0],1),cap([pw[0],.1,pw[2]],[pw[0],.17,pw[2]-.02],.06,.054)))),[[-.36,-.01,-.78],[.36,.2,-.42]],pc(pw[2]),['pwL','pwR','ftL','ftR'],{h:.0092,k:40,mr:fur});
// shirt cuffs with gold links: he is dressed for the concert
const cw=[wr[0],.235,.238],cuff=sis(.008,cap([cw[0],.15,.245],[cw[0]+.005,.34,.222],.094,.092),p=>-cap([cw[0],.1,.25],[cw[0]+.005,.4,.215],.074,.074)(p),p=>.196-p[1]+(p[2]-.24)*.12,p=>p[1]-.312-(p[2]-.24)*.12);
add('cuff',mir(u(cuff,tor([cw[0],.312,.228],.09,.0075))),[[-.35,.15,.1],[.35,.36,.38]],p=>'#fff6e2',['faL','faR'],{h:.0085,mr:[0,.7]});
add('links',mir(u(cyl([cw[0]+.045,.255,.322],.02,.012,2,.006),cyl([cw[0]+.092,.255,.24],.02,.012,0,.006))),[[-.36,.2,.2],[.36,.3,.36]],GO,['faL','faR'],{h:.006,mr:gold});
// ---- head
const H=(x,y,z)=>[x,hc[1]+y,hc[2]+z];
const skull=su(.06,ell(H(0,.03,-.02),[.185,.175,.18]),mir(ell(H(.115,-.05,.05),[.075,.085,.09])),ell(H(0,-.055,.12),[.115,.085,.13]));
const muz=mir(ell(H(.052,-.078,.222),[.072,.055,.07])),bridge=su(.03,cap(H(0,.07,.13),H(0,-.015,.245),.062,.05),mir(cap(H(.045,.075,.135),H(.145,.115,.1),.035,.022)));
const sock=mir(ell(H(.092,.022,.2),[.055,.043,.05]));
const face=i(sub(su(.03,skull,muz,bridge),sock,.022),p=>-(p[1]-(hc[1]-.128)-Math.max(0,.1-(p[2]-hc[2]))*-.5));
const whisk=p=>{const q=[Math.abs(p[0]),p[1]-hc[1],p[2]-hc[2]];if(q[2]<.2)return 0;for(const[a,b]of[[.07,-.075],[.092,-.064],[.088,-.092]])if(L(q[0]-a,q[1]-b)<.0068)return 1;return 0};
add('face',face,[[-.24,hc[1]-.2,hc[2]-.22],[.24,hc[1]+.24,hc[2]+.34]],(p,n)=>{const x=Math.abs(p[0]),y=p[1]-hc[1],z=p[2]-hc[2];if(whisk(p))return'#8a4a24';if(n[1]<-.75&&y<-.11)return'#6b1b2a';if(z>.17&&x<.004+.0&&y<-.045)return'#8a3a28';let c=mix(FU,FD,ss(.1,.02,x)*ss(.03,.16,y)*.5);const m=Math.min(ell(H(.055,-.085,.22),[.09,.062,.1])([x,p[1],p[2]]),9);c=mix(c,CR,ss(.012,-.004,m));const br=L((x-.095)/.075,(y-.085)/.022);c=mix(c,CR,ss(1.2,.7,br)*.0);c=mix(c,CR,ss(.05,.02,Math.abs(L((x-.092)/.95,(y-.012))-.066))*ss(-.01,-.05,y)*.6);return c},'head',{h:.0074,mr:fur});
const nose=su(.016,ell(H(0,-.012,.285),[.05,.026,.026]),ell(H(0,-.034,.288),[.022,.024,.02]));
add('nose',sub(nose,mir(ell(H(.03,-.022,.31),[.011,.008,.016])),.004),[[-.08,hc[1]-.08,hc[2]+.22],[.08,hc[1]+.04,hc[2]+.34]],'#3a1220','head',{h:.0052,mr:[.05,.22]});
// the mouth: a dark hall behind the teeth; the jaw is its own bone and really opens
add('maw',ell(H(0,-.115,.09),[.088,.035,.135]),[[-.12,hc[1]-.18,hc[2]-.08],[.12,hc[1]-.05,hc[2]+.26]],'#4a0d1e','head',{h:.011,mr:[0,.5],ao:.8,noAO:1});
const tooth=(x,z,h,r,d)=>cap(H(x,d>0?-.172:-.115,z),H(x,(d>0?-.172+h:-.115-h),z+.004),r,r*.35);
add('fangs',u(mir(tooth(.06,.236,.04,.0145,-1))),[[-.1,hc[1]-.2,hc[2]+.18],[.1,hc[1]-.08,hc[2]+.31]],'#fffaf0','head',{h:.0052,mr:[0,.25],ao:1});
const jawS=su(.03,ell(H(0,-.165,.19),[.078,.04,.075]),mir(cap(H(.062,-.15,.17),H(.11,-.115,-.03),.036,.045)),ell(H(0,-.16,.05),[.09,.035,.12]),ell(H(0,-.19,.215),[.036,.03,.03]));
const jaw=sub(jawS,ell(H(0,-.112,.12),[.068,.042,.135]),.012);
add('jaw',jaw,[[-.18,hc[1]-.25,hc[2]-.12],[.18,hc[1]-.05,hc[2]+.3]],(p,n)=>ell(H(0,-.112,.12),[.074,.05,.142])(p)<0&&n[1]>-.2?'#5a1022':mix(FU,CR,ss(.02,.16,p[2]-hc[2])),'jaw',{h:.0072,mr:fur});
add('tongue',disp(ell(H(0,-.145,.125),[.05,.02,.115]),p=>.006*Math.exp(-((p[0]/.009)**2))),[[-.08,hc[1]-.18,hc[2]-.0],[.08,hc[1]-.1,hc[2]+.26]],'#ff7383','jaw',{h:.0075,mr:[0,.25,0,.6],ao:.95,noAO:1});
add('teethL',u(mir(tooth(.046,.222,.024,.011,1))),[[-.09,hc[1]-.2,hc[2]+.18],[.09,hc[1]-.1,hc[2]+.28]],'#fffaf0','jaw',{h:.0052,mr:[0,.25],ao:1});
// ears, tucked into the mane
const ear=sub(ell([.17,1.645,.7],[.062,.075,.034]),ell([.172,1.645,.733],[.042,.053,.024]),.01);
add('ears',mir(rot(ear,[.17,1.6,.7],[8,14,-22])),[[-.31,1.54,.62],[.31,1.76,.78]],(p,n)=>L((Math.abs(p[0])-.187)/.042,(p[1]-1.645)/.053)<.95&&n[2]>.1?'#a04a3a':FU,['earL','earR'],{h:.0072,mr:fur});
K.earL=[[.17,1.6,.7],[.2,1.68,.7],.05];K.earR=[[-.17,1.6,.7],[-.2,1.68,.7],.05];
// ---- the mane. locks are thick, ridged flames, built directly
const nm=a=>{const l=L(...a)||1;return a.map(x=>x/l)},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function lock(pts,w,t,up,n=15,m=12){const at=q=>{const k=pts.length-1,x=Math.min(k-1e-6,Math.max(0,q)*k),j=Math.floor(x),f=x-j,g=e=>pts[Math.max(0,Math.min(k,e))],a=g(j-1),b=g(j),c=g(j+1),d=g(j+2);return[0,1,2].map(e=>.5*(2*b[e]+(c[e]-a[e])*f+(2*a[e]-5*b[e]+4*c[e]-d[e])*f*f+(3*b[e]-a[e]-3*c[e]+d[e])*f*f*f))};
 const V=[],I=[],U=[];for(let k=0;k<=n;k++){const q=k/n,c=at(q),d=nm(at(Math.min(1,q+.02)).map((x,e)=>x-at(Math.max(0,q-.02))[e])),s=nm(cr(up,d)),h=nm(cr(d,s)),r=(q<.32?.62+.38*Math.sin(q/.32*1.5708):Math.pow(1-(q-.32)/.68,.85))+.004;
  for(let j=0;j<m;j++){const a=j/m*6.28318,X=Math.cos(a),Y=Math.sin(a),g=j%2?1:.86;V.push(c.map((x,e)=>x+s[e]*X*w*r*(.94+.06*g)+h[e]*Y*t*r*g));U.push(q)}}
 for(let k=0;k<n;k++)for(let j=0;j<m;j++){const a=k*m+j,b=k*m+(j+1)%m;I.push(a,b,a+m,b,b+m,a+m)}
 const N=V.map(()=>[0,0,0]);for(let k=0;k<I.length;k+=3){const[a,b,c]=[V[I[k]],V[I[k+1]],V[I[k+2]]],g=cr(b.map((x,e)=>x-a[e]),c.map((x,e)=>x-a[e]));for(let e=0;e<3;e++)for(let q=0;q<3;q++)N[I[k+e]][q]+=g[q]}
 const o=at(.3),q=Math.round(n*.3)*m;let sg=0;for(let j=0;j<m;j++)for(let e=0;e<3;e++)sg+=N[q+j][e]*(V[q+j][e]-o[e]);if(sg<0){for(let k=0;k<I.length;k+=3){const t=I[k];I[k]=I[k+1];I[k+1]=t}for(const x of N)for(let e=0;e<3;e++)x[e]*=-1}
 return{V,I,N:N.map(nm)}}
const NM=16,mc=[0,1.43,.56],pol=(a,r,z)=>[mc[0]+Math.sin(a)*r,mc[1]+Math.cos(a)*r,z];
const fire=(r0,r1,c)=>p=>{const r=L(p[0]-mc[0],p[1]-mc[1]),t=(r-r0)/(r1-r0);return t<.5?mix(c[0],c[1],t*2):mix(c[1],c[2],t*2-1)};
const lk=(n,pts,w,t,up,c,b,x={})=>P.push(Object.assign({n,raw:lock(pts,w,t,up,x.n,x.m),c,b,mr:[0,.5,.04,.35],ao:1},x));
for(let k=0;k<NM;k++){const a=(k+.5)/NM*6.28318,o=k%2,low=Math.cos(a)<-.5?1:0,R=(o?.6:.69)-(low?.07:0),z=.5;
 B['mA'+k]=['head',pol(a,.17,.54)];B['mB'+k]=['mA'+k,pol(a,.4,.45)];K['mA'+k]=[pol(a,.15,.54),pol(a,.38,.46),.03];K['mB'+k]=[pol(a,.42,.44),pol(a,.68,.28),.03];
 const s=.1*(o?1:-1);
 lk('outer'+k,[pol(a,.1,.5),pol(a+s*.3,.3,.47),pol(a+s*.35,.47,.4),pol(a-s*.5,R,o?.2:.3)],.112,.085,[0,0,1],fire(.2,.66,['#5e0f26','#c81e3c','#f2413f']),['mA'+k,'mB'+k],{k:22});
 const am=a+.5/NM*6.28318;
 lk('mid'+k,[pol(am,.1,.62),pol(am-s*.2,.25,.64),pol(am-s*.2,.39,.6),pol(am+s*.5,(o?.57:.5)-(low?.05:0),o?.46:.54)],.09,.07,[0,0,1],fire(.18,.5,['#a01733','#f0353e','#ff6a3a']),['mA'+k,'mB'+k],{k:22});
 const top=Math.cos(a)>.3;
 lk('inner'+k,[pol(a,.12,.68),pol(a+s*.2,.2,.72),pol(a+s*.2,.27,.725),pol(a-s*.6,(o?.36:.325)+(top?.03:0),.7)],.06,.046,[0,0,1],fire(.17,.35,['#e5333b','#ff6a35','#ffb648']),'mA'+k,{n:13,m:10})}
// the ruff behind it, and the locks that run down his chest and over his withers
const ruff=disp(su(.06,ell([0,1.41,.53],[.27,.28,.12]),ell([0,1.27,.44],[.26,.27,.17])),p=>-.012*Math.abs(Math.sin(Math.atan2(p[0],p[1]-1.36)*11)));
add('ruff',ruff,[[-.36,.95,.24],[.36,1.76,.7]],p=>mix('#8a1730','#4c0c20',ss(.5,.35,p[2])),['neck','head'],{h:.018,mr:[0,.6,0,.3]});
for(const[x,y,z,l,dx,b]of[[0,1.42,.36,.3,0,'neck'],[.12,1.38,.36,.27,.05,'neck'],[-.12,1.38,.36,.27,-.05,'neck'],[.2,1.28,.34,.26,.09,'neck'],[-.2,1.28,.34,.26,-.09,'neck'],[.25,1.16,.34,.24,.08,'neck'],[-.25,1.16,.34,.24,-.08,'neck']])
 lk('nape'+x+y,[[x,y,z+.1],[x*1.12+dx*.4,y+.045,z-l*.3],[x*1.15+dx*.8,y+.01,z-l*.72],[x*1.12+dx,y-.04+(x?-.02:.03),z-l*1.15]],.085,.06,[0,1,0],p=>mix('#a01733','#e8333c',ss(z,z-l,p[2])),['neck','chest'],{n:12});
for(const[x,y,l]of[[.24,1.12,.27],[-.24,1.12,.27],[.17,1.0,.24],[-.17,1.0,.24],[.07,.95,.24],[-.07,.95,.24],[0,.99,.34]])
 lk('bib'+x,[[x,y,.42-Math.abs(x)*.3],[x*1.1,y-.05,.585-x*x*3],[x*1.1,y-l*.65,.6-x*x*3.4],[x*.9,y-l*1.12,.545-x*x*3.4]],.075,.055,[0,0,1],p=>mix('#c41f3a','#ff5a3c',ss(y,y-l,p[1])),'chest',{n:12});
// chin tuft and cheek tufts, on the jaw
lk('beard',[H(0,-.165,.18),H(0,-.2,.225),H(0,-.25,.225),H(0,-.31,.19)],.05,.034,[0,0,1],p=>mix('#e5333b','#ffa040',ss(hc[1]-.2,hc[1]-.31,p[1])),'jaw',{n:11,m:10});
// ---- bow tie: a big gold silk bow with folds
const by=1.05,bz=.625,wingT=(sg)=>{const f=p=>{const x=(p[0]*sg),y=p[1]-by,z=p[2]-bz;const t=Math.max(0,Math.min(1,(x-.02)/.2)),hh=.035+.085*Math.pow(t,.8),th=.03+.018*Math.sin(t*3.1)-.007*Math.cos(y/hh*7)*(1-t*.4);const e=S.box([.115,0,0],[.105,hh,th],.018)([x,y,z+t*.03]);return e*.75};return f};
add('bow',u(wingT(1),wingT(-1)),[[-.26,by-.15,bz-.1],[.26,by+.15,bz+.08]],(p,n)=>{const x=Math.abs(p[0]),y=Math.abs(p[1]-by),t=(x-.02)/.2,hh=.035+.085*Math.pow(Math.max(0,t),.8);return x>.2||y>hh-.017?'#fff1c4':mix(GO,'#e08a1e',.55*Math.max(0,Math.cos((p[1]-by)/hh*7)))},'bow',{h:.0072,mr:[.12,.34]});
add('knot',disp(S.box([0,by,bz+.005],[.035,.043,.042],.02),p=>.003*Math.cos(p[0]*170)),[[-.06,by-.07,bz-.06],[.06,by+.07,bz+.07]],'#ffd876','bow',{h:.006,mr:[.12,.34]});
add('gem',ell([0,by,bz+.05],[.017,.02,.012]),[[-.03,by-.03,bz+.02],[.03,by+.03,bz+.08]],'#ff3f55','bow',{h:.0046,mr:[.1,.06,.5],ao:1});
// ---- tail with its flame of a tuft
const T=[[0,1.08,-.76],[0,1.05,-.93],[0,1.07,-1.1],[0,1.18,-1.23],[0,1.34,-1.28]],te=[0,1.66,-1.22];
T.forEach((p,k)=>{B['t'+k]=[k?'t'+(k-1):'hips',p];K['t'+k]=[p,T[k+1]||[0,1.5,-1.27],.03]});
add('tail',su(.03,...T.slice(0,4).map((p,k)=>cap(p,T[k+1],.043-k*.004,.039-k*.004))),[[-.08,.96,-1.36],[.08,1.4,-.7]],p=>mix(FU,FD,.25),['t0','t1','t2','t3','t4','hips'],{h:.0105,k:26,mr:fur});
K.t0=[T[0],T[1],.04];
add('ring',u(tor([0,1.17,-1.222],.038,.011,1)),[[-.07,1.1,-1.3],[.07,1.24,-1.15]],GO,'t3',{h:.0058,mr:gold});
for(let k=0;k<7;k++){const a=k/6*6.28318,r=k===6?0:1,x=Math.sin(a)*r,z=Math.cos(a)*r;lk('tuft'+k,[[x*.01,1.29,-1.275+z*.01],[x*.08,1.38,-1.275+z*.08],[x*.1,1.49,-1.27+z*.095],[x*.1,1.72-(r?.09:0),-1.2+z*.1]],.062,.05,Math.abs(z)>.7?[1,0,0]:[0,0,1],p=>mix('#a01733',mix('#f0353e','#ff8a3a',ss(1.5,1.68,p[1])),ss(1.3,1.48,p[1])),'t4',{n:12,m:10})}
// ---- eyes are drawn; they lie on a smooth surface under the brow
const ef=su(.03,skull,muz,bridge,mir(ell(H(.092,.022,.135),[.06,.05,.042])));
const eb=mir(ell(H(.092,.02,.118),[.056,.046,.05]));
add('ball',eb,[[-.17,hc[1]-.05,hc[2]+.02],[.17,hc[1]+.09,hc[2]+.2]],'#fff8ea','head',{h:.0068,mr:[0,.25],noAO:1});
const ed=u(face,eb),dec=[['eyeL',1],['eyeR',-1]].map(([n,x])=>({n,b:'head',f:ed,c:[x*.098,hc[1]+.036,hc[2]+.32],s:[.142,.142],nx:18,ny:18,lift:.003}));
require('./bake')('bram',{bones:B,skin:K,parts:P,decals:dec,pts:{hc,mc}});
