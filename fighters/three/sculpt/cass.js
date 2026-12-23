/* Cass Quarry: a small, stocky miner carrying a mountain. Boulder shoulders, block fists, crystal growing out of her back. */
const S=require('./sdf'),{sis,mir,u,su,sub,i,off,cap,sph,ell,box,tor,cyl,pl,rot,disp}=S;
const o={hipX:.118,hipY:.9,pel:.94,kneeY:.49,ankY:.1,hipW:.152,spine:1.05,waist:.126,chest:1.225,chestW:.192,neck:1.53,head:1.595,shX:.285,shY:1.45,ua:.33,fa:.35,b:1.12,ab:1,hs:.94,hand:1,face:{jaw:1.0,nose:1.12}};
const H=require('./human')(o),B=H.bones,K=H.skin,j=H.j,A=H.inHead,hc=H.hc,s=o.hs;
const PK='#ff8fa6',PD='#b84c68',PL='#40334f',PLD='#2a2036',TN='#f0c270',LE='#7a4a30',IR='#6d6a78',SK=[.93,.73,.565],HA=[.2,.095,.15],GO='#ffcf4a',YE='#fff0b0';
const P=[],add=(n,f,box,c,b,x={})=>P.push(Object.assign({n,f,box,c,b},x)),slab=(n,d,w)=>p=>Math.abs(pl(n,d)(p))-w,shade=(c,k)=>c.map(v=>Math.min(1,v*k)),hx=h=>[16,8,0].map(q=>(parseInt(h.slice(1),16)>>q&255)/255);
const mixc=(a,b,k)=>a.map((v,q)=>v+(b[q]-v)*k),ss=(d,w)=>{const x=Math.max(0,Math.min(1,.5+d/w));return x*x*(3-2*x)},on=(under,over,d,w=.007)=>mixc(over,under,ss(d,w));
// ---- stone: flat faces cut at seeded angles, veined with gold ----
const rnd=k=>{const x=Math.sin(k*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const hs3=(a,b,c)=>{const x=Math.sin(a*12.9898+b*78.233+c*37.719)*43758.5453;return x-Math.floor(x)};
const ns=(x,y,z)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),f=v=>v*v*(3-2*v),a=f(x-X),b=f(y-Y),c=f(z-Z),L=(p,q,t)=>p+(q-p)*t;return L(L(L(hs3(X,Y,Z),hs3(X+1,Y,Z),a),L(hs3(X,Y+1,Z),hs3(X+1,Y+1,Z),a),b),L(L(hs3(X,Y,Z+1),hs3(X+1,Y,Z+1),a),L(hs3(X,Y+1,Z+1),hs3(X+1,Y+1,Z+1),a),b),c)};
const cut=(c,D)=>{const f=p=>{const x=p[0]-c[0],y=p[1]-c[1],z=p[2]-c[2];let a=-9,b=-9;for(const d of D){const v=x*d[0]+y*d[1]+z*d[2]-d[3];if(v>a){b=a;a=v}else if(v>b)b=v}const k=.012,h=Math.max(k-(a-b),0)/k;return a+h*h*k*.25};f.D=D;f.c=c;return f};
const nrm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)};
const rock=(c,r,seed,n=24)=>{const D=[];for(let k=0;k<n;k++){const y=1-2*(k+.5)/n,a=k*2.39996+seed,q=Math.sqrt(1-y*y),v=nrm([Math.cos(a)*q+(rnd(seed+k)-.5)*.5,y+(rnd(seed*3+k)-.5)*.5,Math.sin(a)*q+(rnd(seed*7+k)-.5)*.5]);D.push([...v,Math.hypot(v[0]*r[0],v[1]*r[1],v[2]*r[2])*(.84+.16*rnd(seed*11+k))])}return cut(c,D)};
const block=(c,h,seed,ch=.8)=>{const D=[];for(let a=0;a<3;a++)for(const m of[1,-1]){const v=[0,0,0].map((_,q)=>(rnd(seed+a*5+m*2+q)-.5)*.26);v[a]=m;const w=nrm(v);D.push([...w,h[a]])}for(let k=0;k<12;k++){const v=k<8?[k&1?1:-1,k&2?1:-1,k&4?1:-1]:[k&1?1:-1,0,k&2?1:-1];const w=nrm(v.map((x,q)=>x+(rnd(seed*5+k*3+q)-.5)*.5));D.push([...w,(Math.abs(w[0])*h[0]+Math.abs(w[1])*h[1]+Math.abs(w[2])*h[2])*(ch+.1*rnd(seed*9+k))])}return cut(c,D)};
const vein=p=>{const q=ns(p[0]*5.2+3,p[1]*5.2+1.7*ns(p[0]*11,p[1]*11,p[2]*11),p[2]*5.2+7)-.5,m=ns(p[0]*3.1+20,p[1]*3.1,p[2]*3.1);return m>.47?Math.abs(q)*.19+Math.max(0,.53-m)*.12:9};
const chip=p=>.0055*(ns(p[0]*24,p[1]*24,p[2]*24)-.5)+.004*Math.max(0,ns(p[0]*13+5,p[1]*30,p[2]*13)-.62)*2;
const stone=f=>disp(f,p=>{const d=f(p);if(Math.abs(d)>.04)return 0;return chip(p)+.013*Math.max(0,1-vein(p)/.0085)});
const S1=hx('#d8c8b0'),S2=hx('#a3968a'),S3=hx('#7a6e72'),S4=hx('#e9ddc6');
const stC=(p,n)=>{const q=Math.floor((n[0]*2.3+n[1]*5.1+n[2]*3.7)*2.1+40)%7,t=rnd(q+3);let c=mixc(S1,S2,t*.75);c=mixc(c,S3,Math.max(0,-n[1])*.55+.25*Math.max(0,Math.sin(p[1]*46+p[0]*9+3*ns(p[0]*4,p[1]*4,p[2]*4))-.55));c=mixc(c,S4,Math.max(0,n[1]-.45)*.8);const g=ns(p[0]*90,p[1]*90,p[2]*90);c=shade(c,g>.8?1.22:g<.16?.8:1);const v=vein(p);return v<.03?on(c,hx('#ffc63a'),v-.0044,.008):c},stM=p=>{const v=vein(p);return v<.0065?[.2,.35,.95]:[.04,.86]};
const sb={mr:stM,h:.0136,k:80};
const mshape=(f,x)=>mir(f);
// shoulders
B.boL=['chest',[.33,1.47,-.02]];B.boR=['chest',[-.33,1.47,-.02]];K.boL=[[.3,1.47,0],[.4,1.47,0],.15];K.boR=[[-.3,1.47,0],[-.4,1.47,0],.15];
const bo=u(rock([.392,1.452,-.025],[.205,.185,.21],2.3,24),rock([.32,1.55,-.13],[.12,.1,.12],5.1,16),rock([.49,1.37,.09],[.1,.1,.1],8.7,14),rock([.46,1.35,-.13],[.1,.12,.1],3.9,14));
for(const m of[1,-1])add('bo'+m,stone(p=>bo([p[0]*m,p[1],p[2]])),m>0?[[.12,1.24,-.28],[.64,1.76,.27]]:[[-.64,1.24,-.28],[-.12,1.76,.27]],stC,m>0?'boL':'boR',sb);
// arms: a dark core with two crags on it, and hands made of blocks
const core=H.onArm(u(cap([0,.29,0],[0,.4,0],.06),sph([0,.35,0],.074),cap([0,-.02,0],[0,.03,0],.09)));
add('core',disp(core,p=>.004*Math.sin(p[1]*120)),[[-.82,.72,-.12],[.82,1.5,.12]],(p)=>{const y=((Math.abs(p[0])-j.wr[0])+(p[1]-j.wr[1])*-1);return'#3a2f3c'},['uaL','faL','uaR','faR'],{h:.0125,mr:p=>[.1,.6]});
add('uarm',stone(H.onArm(u(block([.008,.5,0],[.092,.115,.092],4.2),block([.04,.42,.02],[.06,.06,.07],1.3)))),[[-.7,.98,-.16],[.7,1.5,.18]],stC,['uaL','uaR'],sb);
add('farm',stone(H.onArm(u(block([.01,.215,0],[.098,.105,.1],7.7),block([.0,.085,.0],[.125,.085,.125],2.9),block([.075,.27,-.02],[.055,.09,.06],6.1),block([-.05,.16,.06],[.06,.09,.06],9.4)))),[[-.86,.66,-.2],[.86,1.3,.2]],stC,['faL','faR'],sb);
const fg=[];for(let k=0;k<4;k++){const z=.116-.077*k,e=k===3?.88:k===1?1.06:1;fg.push(block([.05,-.225*e,z],[.066,.066,.037],k+1.5,.86),block([-.052,-.262*e,z],[.058,.052,.036],k+4.5,.86),block([-.098,-.19,z],[.036,.062,.034],k+7.5,.86))}
const fist=u(block([.018,-.105,-.002],[.112,.115,.152],3.3,.84),...fg,p=>rot(block([-.045,-.13,.175],[.052,.092,.045],6.6,.84),[-.045,-.13,.175],[0,0,-18])(p),block([-.105,-.215,.165],[.046,.052,.043],2.2,.84));
add('fist',stone(H.onArm(p=>fist(p.map(v=>v/1.15))*1.15)),[[-1.26,.4,-.27],[1.26,1.09,.3]],stC,['haL','haR'],Object.assign({},sb,{h:.0152}));
// iron bands round the wrists, bolted on
const bandS=q=>Math.max(block([0,.02,0],[.152,.027,.152],1.1,.8)(q),-block([0,.02,0],[.1,.2,.1],1.1,.86)(q));
add('iron',H.onArm(u(disp(bandS,p=>0),...[[.153,0],[0,.153],[0,-.153]].map(([x,z])=>sph([x,.02,z],.0165)))),[[-.95,.66,-.19],[.95,1.15,.19]],(p,n)=>n[1]>.4?'#a09cae':IR,['faL','faR'],{h:.0122,mr:[.65,.42]});
// ---- crystals ----
const crystal=(a,b,w,seed=1,sides=6)=>{const d=nrm(b.map((v,k)=>v-a[k])),L=Math.hypot(...b.map((v,k)=>v-a[k])),up=Math.abs(d[1])>.9?[1,0,0]:[0,1,0],x=nrm([d[1]*up[2]-d[2]*up[1],d[2]*up[0]-d[0]*up[2],d[0]*up[1]-d[1]*up[0]]),y=[d[1]*x[2]-d[2]*x[1],d[2]*x[0]-d[0]*x[2],d[0]*x[1]-d[1]*x[0]];const R=(t,r,k)=>{const an=(k/sides)*6.2832+seed,q=r*(.82+.3*rnd(seed*3+k%sides));return a.map((v,m)=>v+d[m]*L*t+x[m]*Math.cos(an)*q+y[m]*Math.sin(an)*q)};const tip=a.map((v,m)=>v+d[m]*L+x[m]*w*.2);const V=[],N=[],I=[],mid=a.map((v,m)=>v+d[m]*L*.4);
 const face=pts=>{const e=pts[1].map((v,k)=>v-pts[0][k]),f=pts[2].map((v,k)=>v-pts[0][k]);let n=nrm([e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]]);const c=pts[0].map((v,k)=>v-mid[k]);if(n[0]*c[0]+n[1]*c[1]+n[2]*c[2]<0){pts=pts.slice().reverse();n=n.map(v=>-v)}const q=V.length;pts.forEach(p=>{V.push(p);N.push(n)});for(let k=1;k<pts.length-1;k++)I.push(q,q+k,q+k+1)};
 for(let k=0;k<sides;k++){const s1=.66+.14*rnd(seed*5+k%sides),s2=.66+.14*rnd(seed*5+(k+1)%sides);face([R(0,w*.72,k),R(0,w*.72,k+1),R(.3,w*.95,k+1),R(.3,w*.95,k)]);face([R(.3,w*.95,k),R(.3,w*.95,k+1),R(s2,w,k+1),R(s1,w,k)]);face([R(s1,w,k),R(s2,w,k+1),tip])}
 return{V,N,I,a,d,L}};
const C0=hx('#0c6f78'),C1=hx('#37d6c8'),C2=hx('#d6fff6');
const gem=(b,a,c,w,seed)=>{const g=crystal(a,c,w,seed);P.push({n:'gem',raw:g,b,ao:1,mr:p=>{const t=g.d.reduce((q,v,k)=>q+v*(p[k]-g.a[k]),0)/g.L;return[.08,.1,.12+.4*t]},c:(p,n)=>{const t=g.d.reduce((q,v,k)=>q+v*(p[k]-g.a[k]),0)/g.L,f=rnd(Math.round(n[0]*9)+Math.round(n[1]*7)*3+seed);return shade(mixc(mixc(C0,C1,Math.min(1,t*1.5)),C2,Math.max(0,t-.62)*1.9),.82+.4*f)}})};
[[0,1.4,-.12,0,1.93,-.4,.07],[.1,1.42,-.12,.2,1.86,-.36,.055],[-.11,1.4,-.12,-.23,1.8,-.4,.058],[.05,1.32,-.13,.09,1.62,-.56,.052],[-.07,1.3,-.13,-.12,1.5,-.55,.05],[.14,1.27,-.11,.29,1.5,-.42,.042],[-.15,1.26,-.11,-.31,1.42,-.4,.04],[0,1.2,-.12,.03,1.27,-.44,.04],[.04,1.47,-.1,.07,1.75,-.26,.034],[-.05,1.47,-.1,-.09,1.72,-.24,.032]].forEach((c,k)=>gem('chest',c.slice(0,3),c.slice(3,6),c[6],k+1));
for(const m of[1,-1]){const q=m>0?'boL':'boR';[[.42,1.56,-.12,.53,1.8,-.25,.042],[.35,1.6,-.15,.37,1.8,-.26,.032],[.5,1.53,-.06,.66,1.68,-.13,.03]].forEach((c,k)=>gem(q,[c[0]*m,c[1],c[2]],[c[3]*m,c[4],c[5]],c[6],k+11+m))
 const e=H.j.el;[[.03,.02,-.06,.12,.07,-.2,.028],[.05,.05,-.02,.17,.15,-.1,.022]].forEach((c,k)=>gem(m>0?'faL':'faR',[(e[0]+c[0])*m,e[1]+c[1],e[2]+c[2]],[(e[0]+c[3])*m,e[1]+c[4],e[2]+c[5]],c[6],k+21+m))}
// the stone the crystals grow from
add('back',stone(u(rock([0,1.34,-.12],[.16,.15,.07],1.9,20),rock([.1,1.23,-.11],[.07,.07,.05],4.4,12),rock([-.1,1.22,-.11],[.07,.06,.05],6.4,12))),[[-.22,1.1,-.24],[.22,1.54,-.02]],stC,'chest',sb);
// ---- head ----
add('face',su(.012,H.face,H.ears),[[-.12,hc[1]-.15,-.13],[.12,hc[1]+.15,.16]],p=>{const x=p[0]/s,y=(p[1]-hc[1])/s,z=p[2]-hc[2];if((x/.0225)**2+((y+.0645)/.0125)**2<1&&z>.075)return'#c2655c';const ck=Math.max(0,1-Math.hypot(Math.abs(x)-.05,y+.034)/.03)*.6;let c=[SK[0]+ck*.03,SK[1]-ck*.17,SK[2]-ck*.13];if(z>0){c=on(c,shade(SK,.62),Math.hypot((x-.052)*.7,(y+.048)*1.6+.2*(x-.05))-.0115+.003*Math.sin(x*400),.008);for(const[a,b]of[[-.03,-.028],[-.041,-.022],[-.047,-.033],[.03,-.027]])c=on(c,shade(SK,.72),Math.hypot(x-a,y-b)-.0016,.0035)}return c},'head',{h:.0049,mr:[0,.55,0,1]});
add('eyes',H.eyes,[[-.08,hc[1]-.04,.02],[.08,hc[1]+.04,.14]],'#f7f1e6','head',{h:.006,mr:[0,.25],noAO:1});
add('neck',i(H.neck,pl([0,1,0],hc[1]-.05)),[[-.1,1.38,-.12],[.1,hc[1]-.03,.09]],SK,['chest','neck','head'],{h:.009,mr:[0,.55,0,1]});
const hairOpen=A(su(.03,ell([0,-.036,.118],[.076,.086,.088]),box([0,-.14,.04],[.12,.06,.1],.02),mir(ell([.1,-.05,.03],[.03,.05,.04]))));
const comb=p=>{const x=p[0]/s,y=(p[1]-hc[1])/s;return-.0032*Math.abs(Math.sin(x*78+Math.sin(y*30)*1.2+p[2]*24))};
add('hair',sub(disp(su(.04,off(H.skull,.015),A(ell([.012,.07,-.02],[.08,.075,.095]))),comb),hairOpen,.008),[[-.13,hc[1]-.12,-.17],[.13,hc[1]+.2,.13]],(p,n)=>shade(HA,1+1.1*Math.max(0,n[1])),'head',{h:.0073,mr:[0,.45]});
B.tuft=['head',[0,hc[1]+.02,-.1]];
[['head',[[-.03,.1,.075],[.03,.112,.092],[.075,.07,.09],[.1,.005,.07]],.028],['head',[[-.045,.1,.07],[-.07,.075,.085],[-.092,.03,.075],[-.1,-.02,.06]],.02],['head',[[.0,.12,.05],[.02,.165,.0],[.03,.18,-.08],[.02,.2,-.15]],.036],['head',[[-.04,.11,.04],[-.05,.15,-.02],[-.06,.16,-.1],[-.075,.17,-.17]],.032],
 ['tuft',[[0,.05,-.09],[0,.05,-.15],[0,.0,-.2],[.01,-.08,-.23]],.045],['tuft',[[.045,.03,-.08],[.07,.02,-.13],[.08,-.04,-.16],[.095,-.11,-.17]],.036],['tuft',[[-.045,.03,-.08],[-.07,.02,-.13],[-.08,-.04,-.16],[-.1,-.1,-.17]],.036],['tuft',[[.02,-.02,-.09],[.03,-.05,-.14],[.03,-.11,-.16],[.045,-.17,-.18]],.032],['tuft',[[-.02,-.02,-.09],[-.03,-.05,-.14],[-.035,-.11,-.16],[-.05,-.16,-.18]],.032]].forEach(([b,p,w],k)=>P.push({n:'lock'+k,raw:S.blade(p.map(a=>[a[0]*s,a[1]*s+hc[1],a[2]*s+hc[2]]),w,.013,[0,1,.2]),b,ao:.95,mr:[0,.45],c:(q,n)=>shade(HA,1.1+.9*Math.max(0,n[1])+(k%3===0?.35:0))}));
// head torch: a strap, a hinge, a fat round lamp
const hairB=su(.04,off(H.skull,.015),A(ell([.012,.07,-.02],[.08,.075,.095]))),ty=.062,strap=A(rot(slab([0,1,0],ty,.011),[0,0,0],[6,0,0]));
add('strap',sis(.004,off(hairB,.0085),p=>-off(H.skull,.004)(p),strap),[[-.13,hc[1]-.0,-.18],[.13,hc[1]+.13,.14]],LE,'head',{h:.006,mr:[0,.6]});
const lc=[0,.066,.122],Lp=f=>A(rot(f,lc,[-8,0,0]));
add('lamp',Lp(u(sub(cyl([0,.066,.124],.036,.021,2,.006),cyl([0,.066,.146],.0275,.012,2,.002)),tor([0,.066,.143],.032,.0052,2),box([0,.066,.1],[.03,.022,.01],.006),mir(cyl([.037,.066,.118],.008,.006,0,.002)))),[[-.07,hc[1]+.0,.08],[.07,hc[1]+.14,.19]],p=>'#ffb13c',['head'],{h:.0044,mr:[.55,.34]});
add('lens',Lp(ell([0,.066,.136],[.027,.027,.0125])),[[-.05,hc[1]+.01,.1],[.05,hc[1]+.12,.19]],'#fffbe0','head',{h:.005,mr:[0,.2,1],ao:1});
// ---- clothes ----
const tank=off(H.torso,.011),nk=su(.02,cap([0,1.47,.06],[0,1.7,.08],.062,.1),cap([0,1.52,-.02],[0,1.7,-.03],.05,.09)),arm=mir(ell([.29,1.47,-.01],[.09,.12,.16]));
add('tank',i(S.sub(S.sub(tank,i(nk,p=>1.4-p[1]),.01),arm,.012),p=>.96-p[1],p=>-.03-p[2]),[[-.28,.94,-.2],[.28,1.56,.2]],PLD,['hips','spine','chest'],{h:.0135,k:26,mr:[0,.85]});
add('chest',i(H.torso,i(off(nk,.028),p=>1.38-p[1]),p=>-.08-p[2]),[[-.26,1.28,-.16],[.26,1.58,.18]],SK,['chest','neck'],{h:.012,mr:[0,.55,0,1]});
const vF=off(H.torso,.024),open=p=>.028+Math.max(0,p[1]-1.0)*.17-Math.abs(p[0])+(p[2]<0?1:0)*-9,fold=p=>.0035*Math.sin(p[1]*62+Math.abs(p[0])*24+Math.sin(p[0]*30))*(p[1]<1.22?1:.3);
const vest=S.sub(sis(.007,disp(vF,fold),p=>-off(H.torso,.002)(p),open,p=>.985+.02*Math.cos(p[0]*12)-p[1]),su(.02,nk,cap([0,1.5,-.08],[0,1.7,-.1],.1,.12)),.01);
const bandY=p=>Math.min(Math.abs(p[1]-1.1),Math.abs(p[1]-1.215))-.0165;
add('vest',vest,[[-.3,.95,-.22],[.3,1.56,.22]],p=>{let c=hx(PK);const b=bandY(p);c=on(c,hx('#ffe88a'),b,.008);c=on(c,hx(PD),Math.abs(b-.0035)-.002,.006);return on(c,hx(PD),-open(p)-.012,.007)},['hips','spine','chest'],{h:.0136,k:26,mr:p=>bandY(p)<0?[.25,.35,.12]:[0,.85]});
add('pocket',mir(sis(.005,off(vF,.012),p=>-vF(p),rot(box([.125,1.285,.14],[.042,.036,.1],.01),[.125,1.285,.14],[0,0,-6]))),[[-.2,1.22,0],[.2,1.35,.22]],p=>on(hx(PK),hx(PD),1.303-p[1],.006),['chest'],{h:.0062,mr:[0,.8]});
add('btn',mir(sph([.125,1.288,.185],.008)),[[-.15,1.26,.12],[.15,1.32,.21]],GO,'chest',{h:.004,mr:[.8,.3]});
// belt with a crystal buckle, rope and a hammer loop
add('belt',sis(.006,off(su(.05,H.belly,H.pelvis),.022),p=>-off(H.belly,.0)(p),slab([0,1,.08],.985,.024)),[[-.22,.92,-.18],[.22,1.05,.18]],LE,['hips','spine'],{h:.0088,mr:[0,.5]});
add('buckle',sub(box([0,.976,.125],[.046,.036,.014],.008),box([0,.976,.14],[.03,.021,.014],.004)),[[-.07,.93,.09],[.07,1.02,.17]],GO,'hips',{h:.0048,mr:[.8,.28]});
gem('hips',[0,.956,.128],[.006,1.004,.15],.016,33);
const coil=[];for(let k=0;k<4;k++)coil.push(p=>rot(tor([0,0,0],.058+.003*(k%2),.0095,0),[0,0,0],[0,k*5-8,0])([Math.abs(p[0]+.178)*(p[0]+.178<0?-1:1)+.02-k*.013,p[1]-.905+k*.004,p[2]-.0]));
add('rope',disp(u(...coil),p=>.0016*Math.sin(Math.atan2(p[1]-.905,p[2])*44+p[0]*300)),[[-.26,.82,-.09],[-.12,.99,.09]],'#e3bd7a','hips',{h:.0058,mr:[0,.85]});
add('ropel',rot(box([-.182,.965,0],[.026,.03,.014],.006),[-.182,.965,0],[0,0,0]),[[-.23,.92,-.03],[-.14,1.01,.03]],LE,'hips',{h:.007,mr:[0,.6]});
// chisel in a loop on the other hip
add('chisel',u(rot(cap([.185,.8,.02],[.185,.95,.02],.011),[.185,.9,.02],[8,0,4]),rot(cyl([.185,.975,.02],.019,.012,1,.005),[.185,.9,.02],[8,0,4]),rot(box([.185,.775,.02],[.018,.03,.006],.003),[.185,.9,.02],[8,0,4])),[[.12,.71,-.04],[.25,1.02,.09]],p=>p[1]>.955?GO:IR,'hips',{h:.0062,mr:[.7,.35]});
// canvas trousers, leather knees, iron-shod boots
const ps=.024,fd=p=>.0042*Math.sin(p[1]*70+Math.sin(p[0]*28)*2.2+p[2]*24)*(p[1]<.62?1:.4);
add('pants',i(su(.05,off(H.pelvis,.014),disp(off(H.legs,ps),fd)),p=>.24-p[1],p=>p[1]-1.0),[[-.3,.22,-.2],[.3,1.02,.18]],p=>{const q=Math.abs(p[0])-(.205+(.95-p[1])*.05);return on(hx(PL),hx('#6a5a80'),Math.abs(q)-.0025,.007)},['hips','thL','thR','shL','shR'],{h:.0142,k:34,mr:[0,.88]});
const kn=j.knee,kp=mir(sis(.006,off(H.legs,.037),p=>-off(H.legs,.02)(p),p=>-p[2]+.012,slab([0,1,0],.5,.073),p=>Math.abs(p[0]-kn[0])-.062));
add('kpad',kp,[[-.24,.4,0],[.24,.6,.16]],p=>on(hx('#8d5a36'),hx('#5b3520'),Math.min(Math.abs(p[1]-.5),Math.abs(Math.abs(p[1]-.5)-.045))-.003,.005),['thL','thR','shL','shR'],{h:.0068,k:34,mr:[0,.5]});
const ax=j.ank[0],bt=mir(su(.03,cap([ax,.3,-.02],[ax,.1,-.03],.077,.066),cap([ax,.055,-.06],[ax+.006,.052,.09],.06,.062),ell([ax+.01,.05,.15],[.062,.05,.075])));
const boots=disp(i(bt,p=>.012-p[1],p=>p[1]-.31),p=>p[1]>.1&&p[1]<.27&&p[2]>.0?-.003*Math.max(0,Math.sin(p[1]*150)):0);
add('boots',boots,[[-.27,0,-.17],[.27,.33,.26]],p=>on(hx(TN),hx('#a8743c'),Math.max(Math.abs(Math.abs(p[0])-ax)-.02,.02-p[2],.1-p[1]),.012),['shL','shR','ftL','ftR'],{h:.0114,k:60,mr:[0,.62]});
add('cuff',mir(disp(tor([ax,.292,-.02],.076,.0165),p=>.002*Math.sin(p[1]*300))),[[-.27,.25,-.14],[.27,.34,.1]],'#8d5a36',['shL','shR'],{h:.0088,mr:[0,.7]});
const toe=sis(.006,off(bt,.0095),p=>-bt(p),p=>.122-p[2]-(p[1]-.05)*.25,p=>.02-p[1]);
add('toe',u(toe,mir(cap([ax-.035,.058,.115],[ax-.03,.095,.09],.006)),mir(cap([ax+.05,.058,.115],[ax+.045,.095,.09],.006))),[[-.28,0,.04],[.28,.15,.27]],'#b9b5c4',['ftL','ftR'],{h:.009,mr:[.75,.32]});
add('sole',i(off(bt,.011),p=>p[1]-.027,p=>.002-p[1]),[[-.28,-.01,-.17],[.28,.045,.27]],p=>'#2f2530',['ftL','ftR'],{h:.0125,mr:[0,.7]});
require("./bake")('cass',{bones:B,skin:K,parts:P,decals:H.decals,pts:Object.assign({hc},j)});
