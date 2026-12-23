const S=require('./sdf'),{sis,mir,u,su,sub,i,off,cap,sph,ell,box,tor,cyl,pl,rot,disp,sc}=S;
// Pip Dial: a small host in a hoodie three sizes too big, a cloud of hair, giant headphones, and two speakers with minds of their own
const o={hipX:.07,hipY:.56,pel:.59,kneeY:.315,ankY:.085,hipW:.095,spine:.68,waist:.085,chest:.775,chestW:.1,neck:.925,head:.965,shX:.115,shY:.89,ua:.165,fa:.15,b:.66,ab:.6,hs:1.42,hand:1.12,face:{}};
const H=require('./human')(o),B=H.bones,K=H.skin,j=H.j,A=H.inHead,hc=H.hc,s=o.hs;
const VI='#a57af6',VD='#6b46b4',VE='#3f2a78',NA='#2a1a52',YE='#ffd23c',CY='#46d6f4',CL='#b4f1ff',PK='#ff6f9c',SK='#a86245',INK='#1a1030',WH='#fff6e2';
const hex=h=>[16,8,0].map(q=>(parseInt(h.slice(1),16)>>q&255)/255),mixc=(a,b,t)=>hex(a).map((v,k)=>v+(hex(b)[k]-v)*Math.max(0,Math.min(1,t)));
const P=[],add=(n,f,bx,c,b,x={})=>P.push(Object.assign({n,f,box:bx,c,b},x)),gloss=[.05,.28],yel=[.12,.3],cloth=[0,.82];
const Y=hc[1],Zc=hc[2],hp=(x,y,z)=>[x*s,Y+y*s,Zc+z*s];
// ---- head: soft and round, big cheeks, a button nose
const sock=mir(ell([.041,.0,.112],[.031,.034,.026]));
const headF=A(sub(su(.03,ell([0,.016,-.008],[.095,.1,.1]),mir(sph([.043,-.04,.045],.045)),ell([0,-.055,.03],[.056,.05,.058]),sph([0,-.088,.058],.02),ell([0,-.0225,.103],[.0125,.0105,.013])),sock,.02));
add('face',headF,[[-.16,Y-.17,-.15],[.16,Y+.18,.19]],p=>{const y=(p[1]-Y)/s,x=Math.abs(p[0])/s,z=p[2]-Zc;const ck=z>.04?Math.max(0,1-Math.hypot(x-.06,(y+.036)*1.25)/.026):0,fr=z>.06&&[[.05,-.028],[.062,-.034],[.054,-.042]].some(([a,b])=>Math.hypot(x-a,y-b)<.0027)?.13:0;return[.66+ck*.14-fr,.385-ck*.02-fr,.27+ck*.03-fr]},'head',{h:.007,mr:[0,.55,0,1]});
add('neck',cap([0,.86,-.02],[0,1.0,0],.045,.044),[[-.07,.8,-.08],[.07,1.06,.06]],SK,['chest','neck','head'],{h:.01,mr:[0,.55,0,1]});
// ---- hair: a cloud that has blown up into a plume
const cl=[[-.005,.115,.062,.05],[.046,.1,.062,.042],[-.052,.098,.056,.04],[.085,.075,.03,.032],[-.082,.07,.03,.03],[.022,.143,.048,.036],[.0,.09,-.01,.055],[.06,.08,-.02,.045],[-.06,.08,-.02,.045],[.075,.055,-.068,.05],[-.075,.055,-.068,.05],[.0,.06,-.09,.055],[.045,-.0,-.085,.044],[-.045,-.0,-.085,.044],[0,-.04,-.085,.036],[.045,.12,-.085,.052],[-.045,.12,-.085,.052]];
const pu=[[.05,.185,-.07,.056],[-.05,.18,-.075,.054],[0,.165,-.115,.052],[.0,.2,-.066,.058],[.03,.165,-.062,.045],[-.035,.16,-.062,.045],[.075,.225,-.085,.04],[-.078,.215,-.09,.036]],pt=[[.018,.27,-.075,.052],[-.035,.262,-.09,.042],[.05,.29,-.1,.036],[.004,.305,-.115,.037],[.03,.318,-.148,.024],[-.03,.3,-.075,.026]];
const ball=l=>l.map(([x,y,z,r])=>sph(hp(x,y,z),r*s));
const cloud=su(.022,...ball(cl)),plume=su(.02,...ball(pu)),tip=su(.018,...ball(pt));
const hairline=A(su(.02,ell([0,-.018,.12],[.083,.082,.09]),ell([0,-.1,.05],[.09,.06,.08])));
const hairCol=p=>{const t=(p[1]-Y+.05)/.5,w=.5+.5*Math.sin(p[0]*38+Math.sin(p[1]*30)*1.6+p[2]*24);return mixc('#0f8fd4','#86ecff',t*1.05+w*.22-.08)};
const by=.03,bandR=.137;const arc=(R,t,w,y0)=>A(sis(.004,cyl([0,by,-.012],R+t,w,2,.004),p=>-cyl([0,by,-.012],R,.2,2)(p),p=>y0-p[1]));
B.hr1=['head',hp(0,.13,-.03)];B.hr2=['hr1',hp(0,.215,-.06)];B.hr3=['hr2',hp(0,.262,-.09)];K.hr1=[hp(0,.13,-.03),hp(0,.21,-.055),.07];K.hr2=[hp(0,.215,-.06),hp(0,.255,-.085),.06];K.hr3=[hp(0,.27,-.09),hp(0,.32,-.14),.03];K.head=[hp(0,-.05,0),hp(0,.09,-.02),.13];
add('hair',sub(sub(su(.016,cloud,plume,tip),hairline,.012),off(arc(bandR,.014,.026,.03),.002),.006),[[-.21,Y-.13,-.24],[.21,Y+.5,.17]],hairCol,['head','hr1','hr2','hr3'],{h:.0112,k:42,mr:[0,.62]});
// ---- headphones: a wide band over the hair, cups as big as the cheeks
add('band',arc(bandR,.0125,.021,.028),[[-.23,Y,-.09],[.23,Y+.24,.06]],YE,'head',{h:.0062,mr:yel});
add('bandpad',u(arc(bandR-.0085,.011,.0165,.075),A(u(...[-.55,-.28,0,.28,.55].map(a=>cap([Math.sin(a)*(bandR+.0125),by+Math.cos(a)*(bandR+.0125),-.021],[Math.sin(a)*(bandR+.0125),by+Math.cos(a)*(bandR+.0125),-.003],.0042))))),[[-.23,Y,-.09],[.23,Y+.24,.06]],VE,'head',{h:.0072,mr:cloth});
const cup=f=>A(mir(rot(f,[.12,-.005,-.012],[0,0,4])));
add('cups',cup(u(sub(cyl([.128,-.005,-.012],.057,.02,0,.012),cyl([.15,-.005,-.012],.041,.01,0,.003),.003),cap([.132,.045,-.012],[.139,.09,-.012],.0115,.009),tor([.134,-.005,-.012],.0575,.0042,0))),[[-.24,Y-.11,-.12],[.24,Y+.15,.09]],YE,'head',{h:.0068,mr:yel});
add('cush',cup(su(.006,tor([.1,-.005,-.012],.041,.0165,0),cyl([.106,-.005,-.012],.045,.01,0,.004))),[[-.19,Y-.1,-.11],[.19,Y+.1,.08]],VE,'head',{h:.009,mr:[0,.6]});
const moon=(c,r,ax)=>{const q=[0,1,2].filter(a=>a!==ax),d=[0,0,0];d[q[0]]=r*.42;d[q[1]]=r*.22;return(h)=>sis(.0015,cyl(c,r,h,ax,.002),p=>-cyl(c.map((v,k)=>v+d[k]),r*.82,h*4,ax)(p))};
add('cupface',cup(u(cyl([.139,-.005,-.012],.041,.003,0,.001))),[[-.22,Y-.08,-.08],[.22,Y+.08,.05]],NA,'head',{h:.0062,mr:[.1,.2]});
add('cupmoon',cup(u(tor([.1435,-.005,-.012],.034,.0036,0),(()=>{const m=moon([.143,-.005,-.012],.021,0)(.004);return p=>m(p)})())),[[-.225,Y-.08,-.08],[.225,Y+.08,.05]],CL,'head',{h:.005,mr:[0,.4,.7],ao:1});
// microphone on a boom, at the corner of the mouth
add('boom',A(u(cap([.127,-.045,.01],[.112,-.078,.066],.0048),cap([.112,-.078,.066],[.066,-.092,.112],.0042),sph([.127,-.045,.01],.009))),[[.06,Y-.17,.0],[.21,Y-.03,.2]],INK,'head',{h:.0048,mr:[.6,.3]});
add('mic',A(su(.004,ell([.058,-.094,.116],[.0175,.014,.0155]))),[[.04,Y-.17,.14],[.12,Y-.1,.23]],p=>PK,'head',{h:.005,mr:[0,.9]});
// ---- hoodie: huge, soft, gathered at the hem and cuffs
const sh=j.sh,el=j.el,wr=j.wr,lerp=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t);
const bodyH=su(.05,sc(cap([0,.615,0],[0,.72,0],.158,.15),[0,.66,0],[1,1,.84]),ell([0,.8,0],[.142,.12,.112]),mir(ell([.09,.865,-.005],[.075,.055,.075])));
const sleeve=mir(su(.03,cap(sh,el,.064,.068),cap(el,lerp(el,wr,.72),.07,.078)));
const wob=p=>{const x=Math.abs(p[0]),e=x>.2?1:0;const a=Math.sin(p[1]*70+x*36+Math.sin(p[2]*30)*1.3),b=Math.sin((x+p[1]*.2)*92+p[2]*20);return -.0036*a*(p[1]<.74||e?1:.35)-(e?.0042*b:0)};
const hood0=disp(su(.035,bodyH,sleeve),wob);
const hoodie=sub(hood0,cap([0,.95,.02],[0,1.1,.03],.05,.09),.015);
add('hoodie',i(hoodie,p=>.545-p[1]),[[-.44,.53,-.17],[.44,1.0,.18]],p=>{const x=Math.abs(p[0]);return mixc(VD,VI,.45+(p[1]-.55)*1.7+(x>.2?.15:0))},['hips','spine','chest','uaL','uaR','faL','faR'],{h:.0122,k:30,mr:cloth});
const rib=(p,f)=>.0028*Math.sin(Math.atan2(p[0],p[2])*f);
add('hem',disp(sc(tor([0,.555,0],.128,.03,1),[0,.555,0],[1,1,.86]),p=>rib(p,34)),[[-.18,.51,-.16],[.18,.6,.16]],VE,['hips'],{h:.0115,mr:cloth});
// the hood, lying in a heap behind the neck, and its collar
const hoodb=su(.03,sc(tor([0,.945,-.012],.082,.034,1),[0,.945,-.012],[1.12,1,.95]),ell([0,.9,-.105],[.095,.085,.055]),ell([0,.955,-.1],[.1,.03,.05]));
add('hood',disp(sub(hoodb,su(.02,ell([0,.975,-.09],[.07,.03,.03]),cap([0,.95,.0],[0,1.1,.01],.05,.07)),.02),p=>-.003*Math.sin(p[0]*70+p[1]*50)),[[-.16,.79,-.19],[.16,1.02,.13]],p=>mixc(VD,VI,.2+(p[1]-.85)*4),['chest'],{h:.01,mr:cloth});
// drawstrings with bright tips
const surf=(x,y,l)=>{let z=.3;for(let k=0;k<60;k++){const d=hoodie([x,y,z]);if(d<.0006)break;z-=d*.8}return[x,y,z+l]};
for(const m of[1,-1]){const a=surf(.034*m,.905,.012),b=surf(.05*m,.85,.012),c=surf(.046*m,.79,.013);add('string'+m,u(cap(a,b,.0058),cap(b,c,.0058)),[[Math.min(a[0],b[0],c[0])-.02,.77,.05],[Math.max(a[0],b[0],c[0])+.02,.93,.19]],CL,'chest',{h:.0042,mr:[0,.6,.2]});add('tip'+m,cap([c[0],c[1]-.004,c[2]],[c[0],c[1]-.026,c[2]+.002],.0088),[[c[0]-.02,.74,.05],[c[0]+.02,.81,.19]],YE,'chest',{h:.0042,mr:yel})}
// chest: a crescent moon sending out waves
const onH=(t,inn,f)=>sis(.0015,off(hoodie,t),p=>-off(hoodie,inn)(p),f,p=>-p[2]);
const mc=[-.0,.715],cres=p=>{const x=p[0]-mc[0],y=p[1]-mc[1];return Math.max(Math.hypot(x+.012,y)-.04,.033-Math.hypot(x-.008,y-.008))},wave=p=>{const x=p[0]-mc[0]-.004,y=p[1]-mc[1]-.004,r=Math.hypot(x,y),a=Math.abs(Math.atan2(y,x)-.3)-.75;return Math.max(Math.min(Math.abs(r-.024),Math.abs(r-.046),Math.abs(r-.068))-.0052,a*r)};
add('moon',onH(.0065,-.004,p=>Math.max(cres(p)+.0,p[0]-.03)),[[-.08,.65,.05],[.08,.78,.2]],YE,['spine','chest'],{h:.0044,mr:[0,.4,.35],k:30});
add('waves',onH(.0058,-.004,p=>Math.max(wave(p),-cres(p)+.004)),[[-.02,.63,.05],[.1,.81,.2]],CL,['spine','chest'],{h:.0042,mr:[0,.4,.45],k:30});
// kangaroo pocket: a raised seam
const pock=p=>{const x=Math.abs(p[0]),y=p[1];return Math.max(y-.655,.585-y,(x-.112+(y-.585)*.55)*.88)};
add('pocket',sis(.004,off(hoodie,.0085),p=>-off(hoodie,-.004)(p),pock,p=>-p[2]),[[-.14,.57,.02],[.14,.67,.2]],p=>{const d=-pock(p);return d<.0075&&p[1]<.65?VE:mixc(VD,VI,.4)},['hips','spine'],{h:.0068,mr:cloth});
// cuffs, fingerless gloves
add('cuffs',H.onArm(disp(cap([0,.004,0],[0,.03,0],.041,.05),p=>.0024*Math.sin(Math.atan2(p[0],p[2])*18))),[[-.45,.6,-.08],[.45,.78,.08]],VE,['faL','faR'],{h:.0085,mr:cloth});
add('hands',H.fist,[[-.52,.52,-.09],[.52,.72,.11]],p=>{const x=Math.abs(p[0])-wr[0],y=p[1]-wr[1],d=(x-y)*Math.SQRT1_2;return d<.071?CY:SK},['haL','haR'],{h:.0062,mr:[0,.6,0,.4]});
// a big round dial worn on each wrist: this is how they are conducted
add('dial',H.onArm(u(cyl([.036,-.034,0],.027,.008,0,.003),...Array.from({length:8},(_,k)=>cap([.036,-.034+Math.cos(k*.785)*.026,Math.sin(k*.785)*.026],[.040,-.034+Math.cos(k*.785)*.026,Math.sin(k*.785)*.026],.0042)))),[[-.5,.54,-.06],[.5,.76,.06]],YE,['haL','haR'],{h:.0046,mr:yel});
add('dialf',H.onArm(u(cyl([.0445,-.034,0],.0175,.003,0,.001))),[[-.5,.54,-.06],[.5,.76,.06]],CL,['haL','haR'],{h:.0045,mr:[0,.3,.6],ao:1});
// ---- joggers, sagging over the shoes
const kn=j.knee,an=j.ank,hipj=j.hip;
const leg=mir(su(.03,cap([.066,.53,0],kn,.084,.07),cap(kn,[an[0],.15,-.015],.072,.076)));
const jog=disp(su(.05,sc(cap([0,.56,0],[0,.6,0],.12,.12),[0,.58,0],[1,1,.88]),leg),p=>-.0045*Math.sin(p[1]*74+Math.sin(Math.abs(p[0])*34+p[2]*40+p[1]*11)*2.2)*(p[1]<.45?1:.3));
add('jog',sub(i(jog,p=>.118-p[1],p=>p[1]-.6),mir(box([.175,.3,0],[.0,.0,.0],0))),[[-.2,.1,-.14],[.2,.62,.14]],p=>mixc(NA,'#4a3190',(p[1]-.1)*1.7),['hips','thL','thR','shL','shR'],{h:.012,k:36,mr:cloth});
const stripe=mir(sis(.002,off(jog,.0055),p=>-off(jog,-.005)(p),p=>Math.abs(p[2]-.0)-.0125,p=>.135-p[1],p=>p[1]-.53,p=>.09-p[0]));
add('stripe',stripe,[[-.21,.12,-.04],[.21,.55,.04]],YE,['hips','thL','thR','shL','shR'],{h:.0066,k:36,mr:[0,.7]});
add('ank',mir(disp(tor([an[0],.118,-.015],.05,.0185),p=>.0022*Math.sin(Math.atan2(p[0]-an[0],p[2]+.015)*14))),[[-.17,.09,-.1],[.17,.15,.07]],VE,['shL','shR'],{h:.0085,mr:cloth});
// ---- enormous trainers
const ax=an[0]+.004,sx1=(c,r)=>ell(c,r);
const up=mir(su(.03,cap([ax,.1,-.03],[ax,.075,-.03],.05,.056),cap([ax,.068,-.035],[ax+.004,.062,.06],.054,.056),ell([ax+.006,.058,.1],[.062,.046,.07])));
const foot=p=>{const x=Math.abs(p[0])-ax,z=p[2]-.03;return Math.hypot(x/.068,z>0?z/.148:z/.128)};
const soleF=mir(p=>{const y=Math.abs(p[1]-.024)-.0215,f=su(.03,sc(cyl([ax,.024,-.03],.066,.03),[ax,.024,-.03],[1,1,1.12]),sc(cyl([ax+.006,.024,.095],.071,.03),[ax+.006,.024,.095],[1,1,1.18]),box([ax+.003,.024,.03],[.062,.03,.07],.0))(p);return S.si(.008,()=>f,()=>y)()});
add('shoe',i(up,p=>.036-p[1]),[[-.17,.03,-.12],[.17,.17,.2]],p=>{const z=p[2],y=p[1];if(z>.105&&y<.085)return WH;return YE},['ftL','ftR'],{h:.0082,mr:[0,.45]});
add('sole',soleF,[[-.18,-.005,-.13],[.18,.055,.21]],p=>WH,['ftL','ftR'],{h:.009,mr:[0,.5]});
add('lit',mir(p=>{const y=Math.abs(p[1]-.027)-.0068,x=Math.abs(p[0]);const f=soleF([p[0],.024,p[2]]);return S.sis(.003,()=>f-.0045,()=>-(f+.004),()=>y)()}),[[-.185,.012,-.135],[.185,.042,.215]],CY,['ftL','ftR'],{h:.007,mr:[0,.4,1],ao:1});
const su2=(z,l)=>{let y=.2;for(let k=0;k<60;k++){const d=up([ax,y,z]);if(d<.0005)break;y-=d*.8}return y+l};
add('laces',mir(u(...[.018,.043,.068].map((z,k)=>{const y=su2(z,.003);return cap([ax-.03,y-.012,z],[ax+.034,y-.012,z+.004],.0075)}),...[.018,.043,.068].map(z=>cap([ax-.02,su2(z,.0),z],[ax+.022,su2(z,0),z+.002],.0075)))),[[-.15,.06,-.0],[.15,.16,.09]],VI,['ftL','ftR'],{h:.0066,mr:[0,.7]});
add('tab',mir(u(box([ax,.128,-.077],[.018,.026,.009],.006),cap([ax-.05,.074,-.05],[ax-.056,.062,.03],.011,.006),cap([ax+.052,.074,-.05],[ax+.06,.062,.03],.011,.006))),[[-.17,.04,-.1],[.17,.17,.05]],PK,['ftL','ftR'],{h:.0056,mr:[0,.6]});
// ---- a cassette clipped to the hem
add('tape',rot(box([.1,.535,.095],[.044,.029,.008],.004),[.1,.535,.095],[0,32,-8]),[[.03,.48,.03],[.17,.59,.16]],WH,'hips',{h:.0048,mr:[0,.4]});
add('tapelab',rot(u(box([.1,.54,.104],[.034,.0145,.002],.001)),[.1,.535,.095],[0,32,-8]),[[.03,.48,.03],[.17,.59,.16]],PK,'hips',{h:.004,mr:[0,.5]});
add('reels',rot(u(cyl([.086,.54,.106],.0085,.003,2,.001),cyl([.114,.54,.106],.0085,.003,2,.001)),[.1,.535,.095],[0,32,-8]),[[.03,.48,.03],[.17,.59,.16]],INK,'hips',{h:.0036,mr:[0,.4]});
// ---- the speakers. Two tweeters for eyes, a woofer for a mouth, brows, and an aerial that shows their mood
const spk=(k,cx,q)=>{const cyy=.8,c=(x,y,z)=>[cx+x,cyy+y,z],[w,h,d]=q.dim,b='sp'+k,bx=(m=.06)=>[[cx-w-m,cyy-h-m,-d-m],[cx+w+m,cyy+h+m,d+m]];
 B[b]=['hips',c(0,0,0)];B['wo'+k]=[b,c(0,q.wy,d-.03)];for(const[e,m]of[['1',1],['2',-1]]){B['ey'+k+e]=[b,c(q.ex*m,q.ey,d)];B['br'+k+e]=[b,c(q.ex*m,q.ey+q.er+.018,d+.012)]}B['an'+k]=[b,c(q.ax,h,-.02)];
 const wo=c(0,q.wy,d),R=q.wr,ey=[1,-1].map(m=>c(q.ex*m,q.ey,d));
 const shellB=box(c(0,0,0),[w,h,d],.035);
 const cab=sub(sub(sub(shellB,box(c(0,0,d+.02),[w-.024,h-.024,.032],.02),.004),mir2(cx,box(c(w+.006,-.02,-.01),[.012,h-.07,d-.05],.006)),.004),u(cyl(wo,R+.004,.075,2),...ey.map(e=>cyl(e,q.er+.002,.05,2)),box(c(0,h-.08,-d-.0),[w-.07,.03,.02],.006)),.004);
 add('cab'+k,cab,bx(.03),(p,n)=>{const y=(p[1]-cyy)/h,x=Math.abs(p[0]-cx);if(p[2]>d-.018&&x<w-.026&&Math.abs(p[1]-cyy)<h-.026)return mixc(NA,VE,.4+y*.4);return mixc(q.c0,q.c1,.5+y*.5)},b,{h:.0175,mr:[.05,.42]});
 // bright edge, corner guards, handle, feet
 add('trim'+k,sis(.004,p=>Math.abs(box(c(0,0,d-.004),[w-.012,h-.012,.012],.02)(p))-.0082,p=>-box(c(0,0,d),[w-.023,h-.023,.1],.018)(p)),bx(.02).map((v,m)=>m?v:[v[0],v[1],d-.05]),q.t,b,{h:.0105,mr:yel});
 const co=[];for(const x of[1,-1])for(const y of[1,-1])for(const z of[1,-1])co.push(sis(.006,off(shellB,.0085),sph(c(x*(w-.004),y*(h-.004),z*(d-.004)),.062)));
 add('corn'+k,u(...co),bx(.03),q.t2,b,{h:.0115,mr:[.75,.3]});
 add('top'+k,u(cap(c(-.075,h,-.03),c(-.065,h+.045,-.03),.011),cap(c(-.065,h+.045,-.03),c(.065,h+.045,-.03),.0125),cap(c(.065,h+.045,-.03),c(.075,h,-.03),.011),...[1,-1].flatMap(x=>[1,-1].map(z=>cyl(c(x*(w-.06),-h-.01,z*(d-.055)),.026,.016,1,.006)))),bx(.075),INK,b,{h:.0075,mr:[.3,.4]});
 // woofer: ring with bolts, rubber roll, pumping cone
 add('ring'+k,u(sub(cyl(c(0,q.wy,d-.006),R+.019,.013,2,.005),cyl(c(0,q.wy,d),R-.004,.05,2),.003),...Array.from({length:8},(_,m)=>sph(c(Math.sin(m*.785+.39)*(R+.0085),q.wy+Math.cos(m*.785+.39)*(R+.0085),d+.006),.0066))),[[cx-R-.04,cyy+q.wy-R-.04,d-.03],[cx+R+.04,cyy+q.wy+R+.04,d+.03]],q.t,b,{h:.0072,mr:yel});
 add('well'+k,sub(cyl(c(0,q.wy,d-.06),R+.006,.02,2),cyl(c(0,q.wy,d-.02),R*.6,.03,2)),[[cx-R-.03,cyy+q.wy-R-.03,d-.1],[cx+R+.03,cyy+q.wy+R+.03,d]],INK,b,{h:.011,mr:[0,.7]});
 const cone=p=>{const r=Math.hypot(p[0]-wo[0],p[1]-wo[1]),z=p[2]-(d-.03);const lip=Math.max(0,1-Math.abs(r-R*.86)/(R*.16));const top=-.028*Math.max(0,1-r/(R*.75))+.014*Math.sqrt(lip);return Math.max((z-top)*.85,-.05-z,r-R+.001)};
 add('cone'+k,cone,[[cx-R-.02,cyy+q.wy-R-.02,d-.1],[cx+R+.02,cyy+q.wy+R+.02,d+.01]],p=>{const r=Math.hypot(p[0]-wo[0],p[1]-wo[1])/R;const a=mixc(q.g,'#ffffff',.15+.2*Math.sin(r*40)),b=hex(INK),m=Math.max(0,Math.min(1,(r-.62)/.12));return a.map((v,k)=>v+(b[k]-v)*m)},'wo'+k,{h:.0088,mr:p=>[0,.5,Math.max(0,.14*Math.min(1,(.74-Math.hypot(p[0]-wo[0],p[1]-wo[1])/R)/.12))],noAO:1});
 add('cap'+k,sc(sph(c(0,q.wy,d-.052),R*.37),c(0,q.wy,d-.052),[1,1,.85]),[[cx-.07,cyy+q.wy-.07,d-.1],[cx+.07,cyy+q.wy+.07,d+.03]],q.g,'wo'+k,{h:.0062,mr:[0,.25,.75],ao:1,noAO:1});
 // eyes and brows
 add('lids'+k,u(...ey.map(e=>sub(cyl([e[0],e[1],d-.004],q.er+.014,.013,2,.005),cyl(e,q.er-.003,.05,2),.003))),[[cx-w,cyy+q.ey-.09,d-.03],[cx+w,cyy+q.ey+.09,d+.03]],q.t,b,{h:.0068,mr:yel});
 ey.forEach((e,m)=>{const n=k+(m+1),z=[e[0],e[1],d-.018],r=q.er;add('ball'+n,ell(z,[r,r,.026]),[[e[0]-.07,e[1]-.07,d-.06],[e[0]+.07,e[1]+.07,d+.03]],WH,'ey'+n,{h:.0066,mr:[0,.18,.25],ao:1,noAO:1});
  add('pup'+n,sis(.002,off(ell(z,[r,r,.026]),.0035),cyl([e[0],e[1],d],r*.5,.1,2)),[[e[0]-.05,e[1]-.05,d-.03],[e[0]+.05,e[1]+.05,d+.04]],p=>mixc(INK,'#ffffff',(r*.27-Math.hypot(p[0]-e[0]-r*.17,p[1]-e[1]-r*.18))/(r*.1)),'ey'+n,{h:.0044,mr:[0,.12],ao:1,noAO:1});
  const by=e[1]+r+.018,sg=m?-1:1;add('brow'+n,su(.01,cap([e[0]-.036*sg*1,by-.002,d+.014],[e[0]+.008*sg,by+.009,d+.016],.0135,.0155),cap([e[0]+.008*sg,by+.009,d+.016],[e[0]+.045*sg,by-.001,d+.01],.0155,.009)),[[e[0]-.08,by-.04,d-.02],[e[0]+.08,by+.04,d+.05]],q.br,'br'+n,{h:.0055,mr:[0,.45],noAO:1})});
 // aerial
 const a0=c(q.ax,h,-.02);add('aer'+k,u(cyl([a0[0],a0[1]+.008,a0[2]],.017,.012,1,.004),cap(a0,[a0[0]+q.al*.25,a0[1]+q.al,a0[2]-.02],.0052,.0036)),[[cx-w-.05,cyy+h-.02,-.12],[cx+w+.12,cyy+h+q.al+.03,.05]],'#cfc3ea','an'+k,{h:.0056,mr:[.8,.25],noAO:1});
 add('aerb'+k,sph([a0[0]+q.al*.25,a0[1]+q.al+.012,a0[2]-.02],.021),[[cx-w-.08,cyy+h+q.al-.03,-.12],[cx+w+.14,cyy+h+q.al+.05,.05]],q.g,'an'+k,{h:.0062,mr:[0,.3,.8],ao:1,noAO:1})};
const mir2=(cx,f)=>p=>f([cx+Math.abs(p[0]-cx),p[1],p[2]]);
// the big one, square and gruff; and the tall one, quick to cry
spk('A',.7,{dim:[.205,.25,.155],wy:-.075,wr:.118,ex:.095,ey:.135,er:.05,ax:.13,al:.13,t:YE,t2:'#f0b428',c0:VE,c1:VI,g:CY,br:YE});
spk('B',-.7,{dim:[.17,.285,.145],wy:-.105,wr:.108,ex:.073,ey:.125,er:.053,ax:-.1,al:.2,t:CY,t2:'#cfe9ff',c0:'#8a2f72',c1:'#ff86b4',g:YE,br:CL});
const fd=headF,dec=[['eyeL',1],['eyeR',-1]].map(([n,x])=>({n,b:'head',f:fd,c:[x*.041*s,Y+.004*s,Zc+.2*s],s:[.08*s,.088*s],nx:16,ny:16})).concat([{n:'mouth',b:'head',f:fd,c:[0,Y-.0585*s,Zc+.2*s],s:[.075*s,.05*s],nx:16,ny:10}]);
require('./bake')('pip',{bones:B,skin:K,parts:P,decals:dec,pts:Object.assign({hc},j)});
