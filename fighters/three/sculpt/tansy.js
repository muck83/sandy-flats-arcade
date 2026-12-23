// Tansy Track, the Parcel Hare: enormous feet, long ears, a post cap and a bag that will not close
const S=require('./sdf'),{sis,mir,u,su,sub,i,off,cap,sph,ell,box,tor,cyl,pl,rot,disp}=S;
const o={hipX:.098,hipY:.76,pel:.8,kneeY:.42,ankY:.085,hipW:.142,spine:.885,waist:.118,chest:.985,chestW:.128,neck:1.155,head:1.2,shX:.142,shY:1.112,ua:.205,fa:.2,b:.92,ab:.66,hs:1,hand:1.3};
const H=require('./human')(o),B=H.bones,K=H.skin,j=H.j,P=[];
const FU='#c58a5f',FD='#7d4c39',CR='#ffdcb4',WH='#fff1dc',MG='#cf2f68',MD='#8f1f50',PL='#5a2650',PD='#3c1838',LE='#8a4b2c',LD='#5f3020',BR='#f0b440',PK='#ff7d8d',PA='#d69b5e',CA='#efe2c8',ST='#e93a5f';
const hx=h=>[16,8,0].map(s=>(parseInt(h.slice(1),16)>>s&255)/255),mix=(a,b,t)=>{a=typeof a==='string'?hx(a):a;b=typeof b==='string'?hx(b):b;t=Math.max(0,Math.min(1,t));return a.map((v,k)=>v+(b[k]-v)*t)},ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const add=(n,f,box,c,b,x={})=>P.push(Object.assign({n,f,box,c,b},x)),
 // a left and a right half with bones of their own, so that neither foot ever pulls on the other
 lr=(n,f,box,c,b,x={})=>{const h=box[1],l=box[0];add(n+'L',f,[[.0005,l[1],l[2]],h],c,b.map(q=>q+'L'),x);add(n+'R',f,[l,[-.0005,h[1],h[2]]],c,b.map(q=>q+'R'),x)},
 on=(f,x,y,z=.3)=>{for(let k=0;k<80;k++){const d=f([x,y,z]);if(d<.0003)break;z-=d*.8}return z},slab=(n,d,w)=>p=>Math.abs(pl(n,d)(p))-w,brass=[.75,.28],cl=[0,.8],fur=[0,.85],lea=[0,.45];
// airmail stripes, her own trim
const air=(v,f=20)=>{const q=((v*f)%4+4)%4;return q<1?ST:q<2?WH:q<3?PL:WH};
const tuft=p=>.0011*Math.sin(p[1]*70+Math.sin(p[0]*31+p[2]*23)*2.4)*Math.sin(p[0]*64+p[2]*58+p[1]*20);
// ---- legs: a great haunch, a shin sloping back to a high heel
const hc=[0,1.352,.02],hip=j.hip,kn=[.122,.425,.055],an=[.125,.085,-.045];
for(const[s,x]of[['L',1],['R',-1]]){B['sh'+s][1]=[kn[0]*x,kn[1],kn[2]];B['ft'+s][1]=[an[0]*x,an[1],an[2]];B['to'+s]=['ft'+s,[an[0]*x,.05,.2]];
 K['th'+s]=[[hip[0]*x,hip[1],0],[kn[0]*x,kn[1]+.03,kn[2]-.02],.1];K['sh'+s]=[[kn[0]*x,kn[1]-.02,kn[2]],[an[0]*x,an[1]+.05,an[2]],.045];K['ft'+s]=[[an[0]*x,an[1]-.02,an[2]],[an[0]*x,.05,.16],.05];K['to'+s]=[[an[0]*x,.045,.24],[an[0]*x,.045,.4],.05]}
const thigh=mir(su(.06,ell([.112,.665,-.012],[.112,.155,.138]),cap([.115,.62,.02],[kn[0],kn[1]+.02,kn[2]-.012],.105,.062)));
const shin=mir(su(.035,cap(kn,[.123,.27,.0],.054,.046),cap([.123,.28,.0],[an[0],.13,an[2]-.005],.046,.036),cap([an[0],.2,-.045],[an[0]+.004,.1,-.088],.03,.03)));
lr('shin',disp(shin,tuft),[[-.2,.06,-.15],[.2,.5,.14]],(p,n)=>mix(mix(FU,FD,ss(.0,-.9,n[2])*.55),CR,ss(.24,.1,p[1])),['th','sh','ft'],{h:.0105,mr:fur});
// the feet: heel, long arch, four fat toes, pads underneath
const ax=an[0],toe=[[-.074,.375,.036],[-.024,.418,.043],[.028,.412,.043],[.077,.365,.037]];
const foot0=su(.03,ell([ax,.066,-.062],[.058,.066,.066]),cap([ax,.08,-.05],[ax,.066,.22],.054,.054),S.sc(cap([ax,.054,.1],[ax,.052,.262],.05,.062),[ax,.05,.2],[1.62,1,1]),...[]);const foot1=su(.012,foot0,...toe.map(([x,z,r])=>su(.02,cap([ax+x*.85,.046,.22],[ax+x*1.12,r+.004,z],r*.86,r*.94),sph([ax+x*1.13,r+.004,z],r*1.04))));
const cleft=u(...[-.052,.002,.056].map(x=>cap([ax+x,.1,.3],[ax+x*1.15,.035,.5],.006,.017)));
const foot=mir(i(sub(foot1,cleft,.01),p=>.003-p[1]));
const pads=(x,z)=>{x=Math.abs(x)-ax;if(Math.hypot(x/.072,(z-.215)/.056)<1)return 1;if(Math.hypot(x/.036,(z+.05)/.04)<1)return 1;for(const[a,b,r]of toe)if(Math.hypot((x-a*1.08)/.024,(z-b+.008)/.028)<1)return 1;return 0};
lr('foot',disp(foot,p=>p[1]>.05?tuft(p)*.7:0),[[-.27,-.01,-.15],[.27,.17,.49]],(p,n)=>{if(n[1]<-.55)return pads(p[0],p[2])?PK:'#f3c79a';return mix(mix(CR,WH,ss(.28,.4,p[2])*.7),FU,ss(.09,.15,p[1])*.5)},['ft','to'],{h:.009,k:60,mr:fur});
// post-red wraps round the arch and ankle, with a brass clasp
const wrapS=(f,t)=>sis(.004,off(f,t),mir(slab([0,.35,1],.092,.034)));
lr('wrap',disp(sis(.005,off(foot0&&mir(foot0),.009),mir(slab([0,.3,1],.09,.036)),p=>.0-p[1]),p=>.0025*Math.max(0,Math.sin((p[2]+p[1]*.3)*260))),[[-.23,-.012,.02],[.23,.14,.14]],p=>MG,['ft'],{h:.0066,mr:cl});
lr('anklet',mir(disp(rot(tor([an[0],.16,-.043],.042,.0155),[an[0],.155,-.04],[-14,0,0]),p=>.002*Math.sin(p[1]*420))),[[-.19,.12,-.11],[.19,.19,.03]],MG,['sh'],{h:.0058,mr:cl});
lr('clasp',mir(box([ax,.118,.082],[.018,.008,.02],.006)),[[-.16,.1,.05],[.16,.14,.12]],BR,['ft'],{h:.0045,mr:brass});
// ---- breeches: full in the haunch, gathered into a cuff above the knee
const pelv=su(.06,ell([0,.8,-.012],[.142,.09,.112]),mir(ell([.07,.76,-.05],[.085,.085,.085])));
const fold=p=>{const a=Math.atan2(p[0]>0?p[0]-.115:p[0]+.115,p[2]);return .0045*Math.sin(a*11+p[1]*9)*ss(.64,.5,p[1])+.003*Math.sin(p[1]*46+p[2]*30+Math.sin(p[0]*24)*2)*ss(.5,.6,p[1])};
add('breeches',i(disp(su(.05,off(pelv,.008),off(thigh,.014)),fold),mir(pl([0,-1,.12],-.462)),p=>p[1]-.88),[[-.27,.43,-.2],[.27,.9,.2]],(p,n)=>{const q=Math.abs(p[0]),a=Math.atan2(p[2]-.01,q-.112);if(n[0]*Math.sign(p[0])>.5&&Math.abs(a)<.17&&p[1]<.78)return CR;return mix(PL,'#7a3a6c',ss(.5,.75,p[1])*.45)},['hips','thL','thR','shL','shR'],{h:.0115,k:30,mr:cl});
const cuff=mir(rot(tor([.121,.468,.032],.076,.0165),[.121,.468,.032],[7,0,0]));
lr('cuff',disp(cuff,p=>.0022*Math.sin(Math.atan2(Math.abs(p[0])-.121,p[2]-.032)*22)),[[-.23,.43,-.08],[.23,.51,.14]],MG,['th','sh'],{h:.0072,k:30,mr:cl});
// scut
const puff=p=>-.009*Math.abs(Math.sin(p[0]*62)*Math.sin(p[1]*58+1)*Math.sin(p[2]*60));B.tail=['hips',[0,.8,-.13]];
add('scut',disp(su(.03,sph([0,.835,-.185],.062),sph([0,.875,-.2],.035)),puff),[[-.09,.74,-.27],[.09,.94,-.1]],(p,n)=>mix(WH,FU,ss(.1,-.8,n[1])*.35),'tail',{h:.0085,mr:fur});
// ---- body, arms
add('body',disp(su(.03,off(H.torso,-.002),mir(su(.02,H.arm,H.fore))),tuft),[[-.46,.8,-.14],[.46,1.24,.15]],(p,n)=>Math.abs(p[0])<.1&&n[2]>.2?CR:mix(FU,FD,ss(.2,-.9,n[2])*.45),['spine','chest','neck','uaL','uaR','faL','faR','haL','haR'],{h:.0118,k:36,mr:fur});
// waistcoat, open over a cream ruff, with airmail piping
const vs=su(.04,off(H.torso,.011),ell([0,.86,0],[.138,.07,.112])),nk=u(cap([0,1.15,.05],[0,1.35,.06],.066,.13),p=>Math.max(Math.abs(p[0])*1.0-(p[1]-.985)*.42,-p[2])*.9),ah=mir(ell([.18,1.1,-.005],[.06,.088,.085]));
const vest=sub(sub(sis(.008,vs,p=>.83-Math.max(0,.05-Math.abs(p[0]))*.7*(p[2]>0?1:0)-p[1],p=>p[1]-1.2),nk,.008),ah,.01),ho=vest;
const sbz=on(vs,.062,.94)+.012;const hem=p=>.83-Math.max(0,.05-Math.abs(p[0]))*.7*(p[2]>0?1:0);
add('vest',vest,[[-.2,.77,-.17],[.2,1.22,.17]],(p,n)=>{if(p[1]-hem(p)<.024)return WH;if(p[2]>0&&nk(p)<.013)return WH;if(ah(p)<.011)return WH;if(p[2]>0&&Math.abs(p[0])<.005)return MD;if(p[2]<0&&Math.abs(p[0])<.045)return MD;return MG},['hips','spine','chest'],{h:.0102,k:24,mr:cl});
add('btn',u(...[.0,.045,.09].map(y=>ell([0,.875+y,on(vest,0,.875+y)+.002],[.0115,.0115,.008]))),[[-.03,.84,.09],[.03,1.0,.16]],BR,['spine'],{h:.0042,mr:brass,ao:1});
add('pocket',sis(.003,off(vs,.007),mir(rot(box([.075,.9,.1],[.03,.0075,.06],.004),[.075,.9,.1],[0,0,6]))),[[-.13,.87,.05],[.13,.93,.14]],WH,['spine'],{h:.0048,mr:cl});
// the ruff: a chest full of pointed tufts
const rf=[];for(let r=0;r<4;r++)for(let k=-2;k<=2;k++){const x=(k+(r%2)*.5)*(.034-r*.004),y=1.155-r*.033,z=.082+.02*Math.sin((r+1)*.8)-Math.abs(x)*.42;if(Math.abs(x)>.085-r*.017)continue;rf.push(cap([x,y+.012,z],[x*.9,y-.04,z+.034-r*.004],.021,.004))}
add('ruff',su(.008,ell([0,1.13,.05],[.075,.05,.05]),...rf),[[-.12,.97,.0],[.12,1.21,.17]],(p,n)=>mix(CR,WH,ss(1.04,1.16,p[1])+n[1]*.3),'chest',{h:.0056,mr:fur});
add('neckf',cap([0,1.12,-.02],[0,1.27,.0],.066,.062),[[-.09,1.08,-.11],[.09,1.3,.08]],(p,n)=>n[2]>.3?CR:FU,['chest','neck','head'],{h:.009,mr:fur});
// gloves: post-red mitts with a cream cuff
add('gloves',H.fist,[[-.6,.68,-.11],[.6,.92,.13]],(p,n)=>ST,['haL','haR'],{h:.0062,mr:[0,.5]});
add('gcuff',H.onArm(u(tor([0,.018,0],.031,.0125),tor([0,.04,0],.0295,.0085))),[[-.5,.78,-.06],[.5,.9,.07]],(p)=>WH,['faL','faR'],{h:.005,mr:fur});
// ---- head
const E=(x,y,z)=>[hc[0]+x,hc[1]+y,hc[2]+z];
const skull=su(.045,ell(E(0,.015,-.012),[.116,.112,.112]),mir(ell(E(.062,-.045,.025),[.062,.055,.066])),ell(E(0,-.035,.085),[.05,.04,.055]),cap(E(0,.02,.09),E(0,-.012,.128),.03,.022));
const muz=su(.012,mir(ell(E(.024,-.047,.128),[.032,.026,.026])),ell(E(0,-.078,.1),[.028,.02,.03]));
const cheek=mir(u(cap(E(.095,-.04,.0),E(.15,-.075,-.03),.026,.003),cap(E(.09,-.06,.01),E(.13,-.112,-.012),.026,.003),cap(E(.092,-.01,-.02),E(.152,-.03,-.055),.024,.003)));
const eyeB=mir(ell(E(.052,.022,.081),[.039,.048,.033]));
const head=su(.012,su(.016,skull,cheek),muz,eyeB);
const hcol=(p,n)=>{const x=Math.abs(p[0]),y=p[1]-hc[1],z=p[2]-hc[2];let c=mix(FU,FD,ss(.35,1,n[1])*.25+ss(-.02,-.12,z)*.3);const m=Math.max(1-ss(.8,1.15,Math.hypot(x/.07,(y+.062)/.042)),ss(.04,.1,x-(y+.06)*.4)*ss(-.02,-.06,y)*.9);if(z>-.06)c=mix(c,CR,m);const k=1-ss(.6,1.2,Math.hypot((x-.088)/.03,(y+.028)/.018));if(z>.02)c=mix(c,PK,k*.45);if(z>.03){c=mix(c,CR,(1-ss(.9,1.12,Math.hypot((x-.052)/.045,(y-.022)/.056)))*.75)}if(x<.016&&y>.0&&z>.05)c=mix(c,CR,.8*(1-ss(.007,.016,x)));return c};
add('head',disp(head,p=>p[2]>hc[2]+.06?0:tuft(p)),[[-.18,hc[1]-.14,-.13],[.18,hc[1]+.15,.2]],hcol,'head',{h:.0068,mr:fur});
add('nose',su(.01,mir(sph(E(.0105,-.016,.153),.0105)),sph(E(0,-.028,.156),.008)),[[-.03,hc[1]-.05,.14],[.03,hc[1]+.01,.2]],'#f0506e','head',{h:.0034,mr:[0,.2],ao:1});
add('teeth',mir(box(E(.0088,-.088,.138),[.0082,.0165,.0045],.0035)),[[-.025,hc[1]-.115,.13],[.025,hc[1]-.06,.18]],'#fffaf0','head',{h:.0033,mr:[0,.3],ao:1});
for(const x of[1,-1])for(const[k,y,e]of[[0,-.036,.012],[1,-.046,-.012],[2,-.056,-.036]])P.push({n:'wh',raw:S.blade([E(.038*x,y,.142),E(.1*x,y+e*.4,.15),E(.17*x,y+e*1.5-.01,.125)],.0022,.0016,[0,1,0],10,5),b:'head',c:WH,ao:1,mr:[0,.6]});
// ears, straight in the bind pose; the bones bend them. a luggage tag is tied to the left one
const ER=[.055,.112,-.05];for(const[s,x]of[['L',1],['R',-1]]){const e=y=>{const t=y;return E(x*(ER[0]+t*.2),ER[1]+t,ER[2]-t*.13)};B['e1'+s]=['head',e(-.01)];B['e2'+s]=['e1'+s,e(.17)];B['e3'+s]=['e2'+s,e(.32)];K['e1'+s]=[e(-.02),e(.13),.03];K['e2'+s]=[e(.2),e(.28),.03];K['e3'+s]=[e(.36),e(.46),.03]}
const e0=E(...ER),ang=[-7.4,0,-11.3],ear1=sub(su(.02,ell([e0[0],e0[1]+.255,e0[2]],[.06,.235,.027]),cap(e0,[e0[0],e0[1]+.12,e0[2]],.036,.034)),ell([e0[0]-.004,e0[1]+.255,e0[2]+.03],[.041,.2,.025]),.012);
const earR=rot(ear1,e0,ang),nick=rot(u(cap([e0[0]+.075,e0[1]+.36,e0[2]-.1],[e0[0]+.075,e0[1]+.36,e0[2]+.1],.03),cap([e0[0]+.068,e0[1]+.3,e0[2]-.1],[e0[0]+.068,e0[1]+.3,e0[2]+.1],.016)),e0,ang),earL=mir(earR);
const cut=p=>p[0]<0?Math.max(earL(p),-nick([-p[0],p[1],p[2]])):earL(p);
add('ears',cut,[[-.27,hc[1]+.05,-.17],[.27,hc[1]+.62,.06]],(p,n)=>{const y=(p[1]-hc[1]-.11)/.5,c=n[2]>.35&&Math.abs(Math.abs(p[0])-(.055+y*.1))<.037&&y>.1&&y<.88?mix('#e8707e',PK,y):mix(FU,FD,Math.max(ss(.72,.86,y),n[2]<0?.25:0));return c},['e1L','e2L','e3L','e1R','e2R','e3R'],{h:.0074,k:34,mr:fur});
// luggage tag on the left ear
const tgC=E(ER[0]+.108,ER[1]+.105,-.03),tg=rot(sub(sis(.004,box(tgC,[.021,.034,.0045],.003),rot(box([tgC[0],tgC[1]-.002,tgC[2]],[.026,.034,.1],.002),tgC,[0,0,0])),cyl([tgC[0],tgC[1]+.024,tgC[2]],.0055,.05,2)),tgC,[0,10,14]);
add('tag',tg,[[tgC[0]-.05,tgC[1]-.06,-.09],[tgC[0]+.05,tgC[1]+.06,0]],(p)=>{const y=p[1]-tgC[1];return y<-.012&&y>-.02||y<0&&y>-.006?PL:WH},'e1L',{h:.0046,mr:cl,ao:1});
add('string',cap([tgC[0]-.006,tgC[1]+.024,tgC[2]],E(ER[0]+.066,ER[1]+.17,-.055),.0035),[[.08,hc[1]+.2,-.1],[.27,hc[1]+.36,.03]],ST,'e1L',{h:.0036,mr:cl,ao:1});
// the post cap: soft crown, airmail band, polished peak, brass badge with an envelope
const cc=E(0,.102,.028),capT=f=>rot(f,cc,[8,0,-9]);
add('capc',capT(disp(su(.02,ell([cc[0],cc[1]+.04,cc[2]-.006],[.122,.05,.112]),cyl([cc[0],cc[1]+.01,cc[2]],.086,.022,1,.008)),p=>.0025*Math.sin(Math.atan2(p[0]-cc[0],p[2]-cc[2])*8)*ss(0,.08,Math.hypot(p[0]-cc[0],p[2]-cc[2])))),[[-.16,cc[1]-.05,-.13],[.16,cc[1]+.13,.19]],(p,n)=>MG,'head',{h:.0064,mr:cl});
add('capb',capT(cyl([cc[0],cc[1]-.002,cc[2]],.0955,.019,1,.006)),[[-.12,cc[1]-.05,-.09],[.12,cc[1]+.06,.16]],p=>WH,'head',{h:.0048,mr:cl});
add('peak',capT(rot(sis(.006,S.sc(cyl([0,cc[1]-.018,cc[2]+.05],.09,.0065,1,.004),[0,cc[1]-.018,cc[2]+.05],[1,1,1.05]),p=>cc[2]+.05-p[2]),[0,cc[1]-.014,cc[2]+.08],[16,0,0])),[[-.12,cc[1]-.08,.05],[.12,cc[1]+.04,.24]],PD,'head',{h:.0046,mr:[.1,.15]});
add('badge',capT(u(cyl([0,cc[1]+.024,cc[2]+.096],.021,.007,2,.003),tor([0,cc[1]+.024,cc[2]+.103],.018,.0028,2))),[[-.05,cc[1]-.02,.09],[.05,cc[1]+.07,.18]],BR,'head',{h:.0038,mr:brass,ao:1});
// ---- the bag: canvas, leather flap, stuffed with parcels
B.bag=['chest',[0,1.13,-.1]];const bc=[0,.975,-.215],bagS=disp(su(.03,box(bc,[.118,.125,.062],.05),ell([0,.94,-.235],[.115,.085,.075])),p=>.003*Math.sin(p[1]*44+Math.sin(p[0]*22)*1.6));
add('bag',bagS,[[-.16,.82,-.35],[.16,1.13,-.11]],(p,n)=>Math.abs(Math.abs(p[0])-.105)<.004?LE:CA,'bag',{h:.009,mr:[0,.9]});
add('flap',disp(u(sis(.006,off(bagS,.011),p=>1.0+Math.abs(p[0])*-.35+.03-p[1],p=>p[2]+.17),mir(box([.0,1.0,-.15],[.12,.012,.02],.008))),p=>0),[[-.16,.93,-.36],[.16,1.14,-.12]],(p,n)=>{const e=p[1]-(1.03-Math.abs(p[0])*.35);return e<.014?LD:LE},'bag',{h:.0078,mr:lea});
add('bagbits',u(box([0,.965,-.296],[.02,.05,.012],.006),mir(box([.072,.9,-.276],[.034,.03,.022],.01))),[[-.13,.85,-.35],[.13,1.04,-.24]],p=>Math.abs(p[0])<.03?LD:LE,'bag',{h:.006,mr:lea});
add('buckle',sub(box([0,.95,-.309],[.022,.018,.006],.004),box([0,.95,-.309],[.012,.008,.02],.002)),[[-.04,.92,-.33],[.04,.98,-.29]],BR,'bag',{h:.004,mr:brass,ao:1});
const par=(n,c,h,e,col,st)=>{const R=f=>rot(f,c,e),r=Math.max(...h)*1.75,inv=rot(p=>p,c,e);const lp=p=>{let q;rot(z=>{q=z;return 0},c,e)(p);return q.map((v,k)=>v-c[k])};
 add(n,R(box(c,h,.007)),[c.map(v=>v-r),c.map(v=>v+r)],p=>{const q=lp(p);if(Math.abs(q[0])<.0065||Math.abs(q[2])<.0065&&Math.abs(q[1])>h[1]*.8||Math.abs(q[1])<.0065&&Math.abs(q[0])<h[0]*1.1&&0)return st;if(q[2]<-h[2]*.9&&q[0]>h[0]*.4&&q[1]>h[1]*.3)return ST;return col},'bag',{h:.0062,mr:[0,.75]});
 add(n+'s',R(u(tor([c[0],c[1]+h[1]+.006,c[2]+.011],.0095,.0035,0),tor([c[0],c[1]+h[1]+.006,c[2]-.011],.0095,.0035,0))),[[c[0]-.06,c[1]+h[1]-.05,c[2]-.06],[c[0]+.06,c[1]+h[1]+.05,c[2]+.06]],st,'bag',{h:.004,mr:cl,ao:1})};
par('par1',[-.055,1.165,-.205],[.058,.05,.05],[8,14,12],PA,MG);par('par2',[.062,1.15,-.215],[.046,.062,.044],[-6,-10,-14],'#e9c79a',PL);par('par3',[-.012,1.262,-.212],[.043,.036,.038],[4,28,-6],'#c78450',ST);
add('tube',cap([.118,1.05,-.2],[.182,1.315,-.225],.024),[[.08,1.0,-.27],[.23,1.36,-.16]],p=>{const t=p[1];return t>1.3||Math.abs(t-1.24)<.01?ST:WH},'bag',{h:.006,mr:cl});
// strap across the chest
add('strap',sis(.005,off(vs,.0095),p=>-off(vs,-.012)(p),slab([.72,.7,0],.7*1.0+.002,.0165),p=>.86-p[1],p=>p[1]-1.165),[[-.2,.84,-.18],[.2,1.18,.18]],p=>Math.abs(pl([.72,.7,0],.702)(p))>.0115?LD:LE,['spine','chest'],{h:.0078,mr:lea});
add('sbuck',rot(sub(box([.062,.94,sbz],[.024,.018,.007],.004),box([.062,.94,sbz],[.013,.009,.03],.002)),[.062,.94,sbz],[0,24,-46]),[[.02,.9,.09],[.11,.98,.16]],BR,'spine',{h:.004,mr:brass,ao:1});
K.bag=[[0,1,-.2],[0,1.1,-.2],.1];
const face=u(head,p=>Math.abs(p[2]-hc[2]-.025)-.004);const decals=[['eyeL',1],['eyeR',-1]].map(([n,x])=>({n,b:'head',f:face,c:[x*.054,hc[1]+.034,hc[2]+.25],s:[.102,.124],nx:18,ny:18})).concat([{n:'mouth',b:'head',f:face,c:[0,hc[1]-.076,hc[2]+.25],s:[.092,.06],nx:16,ny:12}]);
require('./bake')('tansy',{bones:B,skin:K,parts:P,decals,pts:Object.assign({hc},j)});
