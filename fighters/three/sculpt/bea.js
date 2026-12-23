/* Bea Ripple: a long, lean surfer. Sleeveless suit in three shells, bare shins and feet, a great knot of hair. Her water is made in cast/bea.js. */
const S=require('./sdf'),{sis,mir,u,su,sub,i,off,cap,sph,ell,box,tor,cyl,pl,rot,disp}=S;
const o={hipX:.094,hipY:.975,pel:1.008,kneeY:.53,ankY:.085,hipW:.128,spine:1.092,waist:.093,chest:1.222,chestW:.142,neck:1.452,head:1.515,shX:.17,shY:1.398,ua:.278,fa:.258,b:.86,ab:.78,hs:1.03,hand:1.04,face:{jaw:.93,nose:1.08}};
const H=require('./human')(o),B=H.bones,K=H.skin,j=H.j,A=H.inHead,hc=H.hc,s=o.hs;
B.bun=['head',[0,hc[1]+.1,-.075]];
const NV='#16305f',ND='#0f2146',BL='#2f86f5',LI='#bff75a',LD='#7fc52e',WH='#eefcff',SK=[.45,.268,.19],SKD='#53301f',HA=[.085,.055,.105],SH='#fff2dc';
const P=[],add=(n,f,box,c,b,x={})=>P.push(Object.assign({n,f,box,c,b},x)),slab=(n,d,w)=>p=>Math.abs(pl(n,d)(p))-w,shade=(c,k)=>c.map(v=>v*k),hx=h=>[16,8,0].map(q=>(parseInt(h.slice(1),16)>>q&255)/255);
// colours laid on with a soft edge as wide as the grid, so stripes stay clean. d: metres, negative inside
const mixc=(a,b,k)=>a.map((v,q)=>v+(b[q]-v)*k),ss=(d,w)=>{const x=Math.max(0,Math.min(1,.5+d/w));return x*x*(3-2*x)},on=(under,over,d,w=.007)=>mixc(over,under,ss(d,w));
const nv=hx(NV),nd=hx(ND),bl=hx(BL),li=hx(LI),ld=hx(LD),wh=hx(WH),cy=hx('#7fd3ff');
const onto=(f,q,d,r=0)=>{q=q.slice();for(let k=0;k<80;k++){const e=f(q)-r;if(e<.0004)break;q=q.map((v,n)=>v+d[n]*e*.8)}return q};
// ---- head: a stripe of lime sun cream over the nose ----
add('face',su(.012,H.face,H.ears),[[-.12,hc[1]-.15,-.13],[.12,hc[1]+.15,.16]],p=>{const x=p[0]/s,y=(p[1]-hc[1])/s,z=p[2]-hc[2];if((x/.0235)**2+((y+.0645)/.0132)**2<1&&z>.08)return'#7d3a35';
  const ck=Math.max(0,1-Math.hypot(Math.abs(x)-.05,y+.036)/.03)*.3,c=[SK[0]+ck*.13,SK[1]-ck*.02,SK[2]];return z<.04?c:on(c,li,Math.max(Math.abs(y+.0195+x*x*1.4)-.0066+.0012*Math.sin(x*150),Math.abs(x)-.054),.0045)},'head',{h:.0044,mr:[0,.46,0,1]});
add('eyes',H.eyes,[[-.08,hc[1]-.04,.03],[.08,hc[1]+.04,.14]],'#f7f1e6','head',{h:.006,mr:[0,.25],noAO:1});
add('neck',i(H.neck,pl([0,1,0],hc[1]-.05)),[[-.09,1.34,-.1],[.09,hc[1]-.03,.09]],SK,['chest','neck','head'],{h:.0085,mr:[0,.5,0,1]});
// hair pulled back hard, combed towards the knot
const bc=[0,.128,-.088],comb=p=>{const x=p[0]/s,y=(p[1]-hc[1])/s-bc[1],z=(p[2]-hc[2])/s-bc[2],d=Math.hypot(x,y,z),a=Math.atan2(x,y+z*.6);return d<.05?0:-.0024*Math.abs(Math.sin(a*15+d*9))};
const hairBase=su(.04,off(H.skull,.0125),A(ell([0,.05,-.05],[.08,.075,.075])));const hairOpen=A(su(.028,ell([0,-.034,.118],[.078,.088,.088]),box([0,-.14,.04],[.12,.06,.1],.02),mir(ell([.1,-.05,.028],[.03,.048,.036]))));
add('hair',sub(disp(hairBase,comb),hairOpen,.008),[[-.13,hc[1]-.12,-.17],[.13,hc[1]+.17,.12]],(p,n)=>shade(HA,1+.9*Math.max(0,n[1])),'head',{h:.006,mr:[0,.42]});
// the knot: one thick rope of hair wound on itself
const kn=[];for(let k=0;k<3;k++){const r=[.05,.041,.024][k],y=[-.002,.026,.05][k],pts=[];for(let q=0;q<=12;q++){const a=q/12*6.2832+k*.8;pts.push([Math.cos(a)*r,y+Math.sin(a*2+k)*.004+q*.0012,Math.sin(a)*r])}for(let q=0;q<12;q++)kn.push(cap(pts[q],pts[q+1],[.034,.03,.026][k]))}
const kr=su(.006,sph([0,.02,0],.045),...kn),twist=p=>{const a=Math.atan2(p[0],p[2]);return-.0026*Math.abs(Math.sin(a*7+p[1]*85))};
const bun=A(p=>{const q=rot(disp(kr,twist),[0,0,0],[-38,0,0]);return q([p[0],p[1]-bc[1]-.012,p[2]-bc[2]+.006])});
add('bun',bun,[[-.12,hc[1]+.04,-.24],[.12,hc[1]+.27,0]],(p,n)=>shade(HA,1+1.0*Math.max(0,n[1])),'bun',{h:.0056,mr:[0,.4]});
add('buntie',A(p=>rot(tor([0,0,0],.054,.0125),[0,0,0],[-38,0,0])([p[0],p[1]-bc[1]+.018,p[2]-bc[2]-.012])),[[-.09,hc[1]+.04,-.19],[.09,hc[1]+.2,.01]],LI,'bun',{h:.0048,mr:[0,.55]});
// loose strands
const st=(b,pts,w,t=.006,up=[0,0,1])=>P.push({n:'st'+P.length,raw:S.blade(pts.map(a=>[a[0]*s,a[1]*s+hc[1],a[2]*s+hc[2]]),w,t,up),b,ao:.95,mr:[0,.42],c:(p,n)=>shade(HA,1.15+.6*Math.max(0,n[1]))});
for(const m of[1,-1]){st('head',[[m*.074,.045,.052],[m*.092,.0,.06],[m*.09,-.05,.062],[m*.104,-.1,.05]],.0105,.005);st('head',[[m*.05,-.06,-.08],[m*.055,-.1,-.1],[m*.05,-.14,-.1],[m*.066,-.17,-.12]],.011,.005)}
for(const[x,y,z,l]of[[.03,.2,-.12,1],[-.045,.19,-.13,.8],[.0,.215,-.09,.9],[-.02,.15,-.17,.9],[.05,.13,-.15,.7]])st('bun',[[x*.8,y-.03,z+.01],[x*1.4,y+.02*l,z-.02*l],[x*2+.01,y+.045*l,z-.06*l],[x*2.4,y+.05*l,z-.1*l]],.0085,.005,[0,1,0]);
// headband
const hb=A(rot(slab([0,1,0],.057,.0125),[0,0,0],[9,0,0]));
add('band',sis(.004,off(hairBase,.0075),p=>-off(H.skull,.002)(p),hb),[[-.13,hc[1]-.02,-.18],[.13,hc[1]+.14,.14]],p=>on(li,ld,-hb(p)-.004,.004),'head',{h:.0044,mr:[0,.6]});
add('knot',A(su(.006,sph([0,.034,-.137],.0175),mir(ell([.022,.038,-.136],[.019,.0145,.011])))),[[-.06,hc[1]-.01,-.19],[.06,hc[1]+.09,-.09]],LI,'head',{h:.0045,mr:[0,.6]});
add('hoops',A(mir(tor([.09,-.062,-.004],.0175,.0036,0))),[[-.12,hc[1]-.11,-.05],[.12,hc[1]-.02,.04]],'#ffc84a','head',{h:.0032,mr:[.8,.25]});
// ---- the suit: navy skin, blue panels, lime piping ----
const tor0=su(.045,H.torso,mir(ell([.066,1.31,.066],[.056,.05,.036]))),skinSuit=off(tor0,.006);
const neckHole=su(.02,cap([0,1.475,.035],[0,1.7,.05],.05,.09),cap([0,1.485,-.02],[0,1.7,-.03],.052,.09)),armHole=mir(ell([.232,1.41,-.012],[.083,.106,.13]));
const vestF=S.sub(S.sub(skinSuit,neckHole,.01),armHole,.012);
// a wave rolls right round the suit: navy above, a foaming crest, then blue water going down into the belt
const crest=p=>{const x=p[0]+(p[2]<0?.09:0);return 1.252+.03*Math.sin(x*24+.7+.5*Math.sin(x*24+.7))+.016*Math.sin(x*49+2)},crest2=p=>1.152+.017*Math.sin(p[0]*33+2.4+.6*Math.sin(p[0]*33));
const suitC=p=>{const y=p[1],a=crest(p),b=crest2(p);let c=mixc(bl,nv,ss(1.1-y,.16)*.9);c=on(c,cy,Math.abs(y-(a-.019))-.0095,.006);c=on(c,wh,Math.abs(y-a)-.0085,.006);c=on(c,cy,Math.abs(y-b)-.0045,.006);c=on(c,nv,a+.004-y,.006);const q=sideR(p);c=on(c,mixc(bl,nd,ss(1.06-y,.1)*.6),q-.006,.005);return on(c,li,Math.abs(q)-.0052,.006)};
add('suit',i(su(.05,vestF,off(H.pelvis,.006)),p=>.93-p[1]),[[-.22,.9,-.17],[.22,1.52,.17]],suitC,['hips','spine','chest','neck'],{h:.0072,k:26,mr:[.06,.34]});
// side panels: a long curve from armpit to hip
const sideR=p=>{const x=Math.abs(p[0]),c=.092+Math.abs(p[1]-1.13)*.16-(p[1]>1.3?(p[1]-1.3)*.5:0);return(c-x)*.9},pan=(r,t=.0055)=>sis(.0035,off(vestF,t),p=>-off(vestF,-.006)(p),r);
const front=p=>-p[2];
// piping at neck and arms, a zip
add('pipe',u(sis(.004,off(neckHole,.009),p=>-off(neckHole,-.002)(p),off(tor0,.013),p=>-off(tor0,-.002)(p),p=>1.36-p[1]),sis(.004,off(armHole,.008),p=>-off(armHole,-.002)(p),off(tor0,.013),p=>-off(tor0,-.002)(p))),[[-.22,1.28,-.17],[.22,1.53,.16]],LI,['chest','neck'],{h:.0052,mr:[0,.5]});
add('zip',sis(.002,off(vestF,.0085),p=>-off(vestF,-.003)(p),p=>Math.abs(p[0])-.0055,front,p=>1.33-p[1]),[[-.02,1.32,0],[.02,1.47,.16]],p=>Math.sin(p[1]*620)>0?WH:'#8fa3b8',['chest'],{h:.0032,mr:[.5,.3]});
// a string of shells
const beads=[],nb=H.neck;let sq=[];for(let k=0;k<26;k++){const a=k/26*6.2832,x=Math.sin(a),z=Math.cos(a),q=onto(nb,[x*.2,1.474-.034*z,z*.2],[-x,0,-z],.004);beads.push(ell(q,[.0095,.0078,.0095]));if(!k)sq=q}
add('shells',u(...beads),[[-.12,1.36,-.12],[.12,1.48,.14]],p=>Math.sin(Math.atan2(p[0],p[2])*13)>0?SH:'#f0c9a0',['chest','neck'],{h:.0042,mr:[.05,.25]});
add('fang',su(.005,ell([0,sq[1]-.02,sq[2]+.004],[.0125,.0165,.008]),ell([.007,sq[1]-.034,sq[2]+.006],[.0075,.012,.006])),[[-.03,sq[1]-.06,sq[2]-.02],[.03,sq[1]+.005,sq[2]+.03]],'#7fe3ff','chest',{h:.0034,mr:[.1,.08,.35]});
// ---- belt with a scallop buckle and a roll-top dry bag ----
const beltR=slab([0,1,.1],1.032,.0165);
add('belt',sis(.005,off(su(.05,H.belly,H.pelvis),.017),p=>-off(H.belly,.0)(p),beltR),[[-.18,.98,-.16],[.18,1.08,.16]],p=>on(li,ld,Math.abs(beltR(p)+.0165)-.006,.005),['hips','spine'],{h:.0058,mr:[0,.5]});
const scal=p=>{const x=p[0],y=p[1]-.997,r=Math.hypot(x,y),a=Math.atan2(x,y);return-.004*Math.max(0,Math.sin(a*11+1.57))*Math.min(1,r*30)};
add('buckle',disp(sis(.004,ell([0,1.02,.103],[.041,.037,.02]),p=>.995-p[1]),scal),[[-.06,.98,.06],[.06,1.08,.15]],SH,'hips',{h:.0038,mr:[.25,.2]});
add('bag',u(su(.01,rot(box([.142,.955,-.045],[.034,.055,.036],.022),[.142,.955,-.045],[0,-14,10])),rot(cap([.14,1.012,-.075],[.146,1.012,-.015],.0125),[.142,.955,-.045],[0,-14,10])),[[.08,.87,-.12],[.22,1.05,.03]],p=>p[1]>.995?LD:Math.abs(p[1]-.955)<.0075?WH:'#ff8a3c',['hips'],{h:.0062,mr:[.05,.4]});
// ---- legs: the suit ends under the knee ----
const legS=off(H.legs,.0065),knee=j.knee;
const thP=p=>{const x=Math.abs(p[0])-.095,a=Math.atan2(x,p[2]),c=1.25+Math.sin(p[1]*9)*.12;return(Math.abs(a-c)-(.34+.45*(p[1]-.55)))*.055};
const legC=p=>{const q=[Math.abs(p[0]),p[1],p[2]],d=Math.max(thP(q),.6+.05*Math.abs(Math.atan2(q[0]-.095,q[2])-1.3)-p[1]);return on(on(nv,bl,d,.006),li,Math.abs(d)-.005,.006)};
add('leg',i(su(.05,off(H.pelvis,.0045),legS),p=>.425-p[1],p=>p[1]-1.0),[[-.24,.4,-.17],[.24,1.02,.15]],legC,['hips','thL','thR','shL','shR'],{h:.0088,k:34,mr:[.06,.34]});
const pad=mir(disp(sis(.004,off(legS,.0095),p=>-legS(p),ell([knee[0],knee[1]+.004,.06],[.05,.07,.05])),p=>.0028*Math.sin(p[1]*230)));
add('pads',pad,[[-.18,.44,0],[.18,.62,.12]],ND,['thL','thR','shL','shR'],{h:.0052,k:34,mr:[0,.6]});
add('hem',mir(sis(.004,off(legS,.0075),p=>-legS(p)-.004,p=>Math.abs(p[1]-.4335)-.0115)),[[-.19,.41,-.1],[.19,.46,.09]],LI,['shL','shR'],{h:.0052,mr:[0,.5]});
// bare shins and feet, one ankle with the board's leash still on it
const ax=j.ank[0],toes=[];for(let k=0;k<5;k++){const x=ax-.026+k*.0158,z=[.138,.143,.137,.127,.112][k],r=[.0165,.0128,.0122,.0115,.0108][k];toes.push(su(.006,cap([x,.024,.085],[x+.002*k,.019,z],r*.95,r)))}
const foot=su(.022,cap([ax,.12,-.026],[ax,.06,-.038],.031,.035),cap([ax,.034,-.052],[ax+.002,.03,.05],.033,.032),cap([ax-.006,.075,.005],[ax-.004,.03,.08],.026,.024),su(.004,...toes),ell([ax+.004,.028,.075],[.043,.024,.04]));
const shin=i(H.legs,p=>p[1]-.44,p=>.09-p[1]);
add('shin',mir(su(.02,shin,i(foot,p=>.003-p[1]))),[[-.2,-.01,-.13],[.2,.45,.2]],(p,n)=>{const x=Math.abs(p[0]);let d=9;for(let k=0;k<5;k++)d=Math.min(d,Math.hypot((x-(ax-.026+k*.0158+.002*k)),(p[2]-[.143,.147,.141,.131,.116][k]))-[.0085,.0065,.006,.0055,.005][k]);return n[1]>.35?on(SK,hx('#d2ff8a'),d,.004):p[1]<.012?shade(SK,1.25):SK},['shL','shR','ftL','ftR'],{h:.0082,k:60,mr:[0,.5,0,1]});
add('leash',u(sis(.004,cyl([-ax,.16,-.022],.046,.021,1,.006),p=>-cyl([-ax,.16,-.022],.034,.1)(p)),box([-ax-.045,.16,-.03],[.01,.013,.013],.004)),[[-.18,.12,-.1],[-.05,.2,.05]],p=>Math.abs(p[1]-.16)<.0055?WH:'#ff8a3c',['shR'],{h:.005,mr:[0,.5]});
// ---- arms: bare, taped wrists, open-fingered gloves ----
add('arm',mir(su(.03,H.arm,H.fore)),[[-.56,.98,-.12],[.56,1.48,.11]],SK,['chest','uaL','faL','uaR','faR','haL','haR'],{h:.0082,k:40,mr:[0,.48,0,1]});
add('hands',H.fist,[[-.7,.82,-.1],[.7,1.1,.12]],p=>{const y=((Math.abs(p[0])-j.wr[0])-(p[1]-j.wr[1]))/Math.SQRT2;return on(SK,li,y-.064,.006)},['haL','haR'],{h:.0048,mr:[0,.5,0,.6]});
add('tape',H.onArm(disp(cap([0,.002,0],[0,.06,0],.0335,.0375),p=>.0016*Math.sin((p[1]+p[0]*.25)*330))),[[-.52,.97,-.09],[.52,1.18,.09]],WH,['faL','faR','haL','haR'],{h:.0052,mr:[0,.75]});
add('tapeb',H.onArm(tor([0,.064,0],.036,.0065)),[[-.5,1.0,-.08],[.5,1.2,.08]],LI,['faL','faR'],{h:.0044,mr:[0,.5]});
require("./bake")('bea',{bones:B,skin:K,parts:P,decals:H.decals,pts:Object.assign({hc},j)});
