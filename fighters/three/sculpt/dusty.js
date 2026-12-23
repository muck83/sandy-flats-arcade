/* Dusty Gale: a flying ace from the waist up. Great quiff, handlebar moustache, goggles that act. Everything below the belt is wind (see cast/dusty.js). */
const S=require('./sdf'),{sis,mir,u,su,sub,i,off,cap,sph,ell,box,tor,cyl,pl,rot,disp}=S;
const o={hipX:.09,hipY:.96,pel:1.0,kneeY:.52,ankY:.08,hipW:.128,spine:1.105,waist:.112,chest:1.255,chestW:.17,neck:1.49,head:1.555,shX:.198,shY:1.44,ua:.285,fa:.265,b:1.0,ab:.92,hs:1.1,hand:1.28,face:{jaw:1.06,nose:1.6}};
const H=require('./human')(o),B=H.bones,K=H.skin,j=H.j,A=H.inHead,hc=H.hc,s=o.hs;
B.qf=['head',[0,hc[1]+.09,.03]];B.qb=['head',[0,hc[1]+.07,-.06]];B.muL=['head',[.02,hc[1]-.05,.12]];B.muR=['head',[-.02,hc[1]-.05,.12]];
const JK='#5a3f96',JD='#372561',CR='#fff1d0',OR='#ff7a3c',OD='#c94a1c',TE='#2fcfc0',TD='#17857f',GO='#f0b43c',LE='#7a4526',SA='#f2b440',SK=[.83,.6,.42],HO=[1,.5,.14];
const P=[],add=(n,f,box,c,b,x={})=>P.push(Object.assign({n,f,box,c,b},x)),slab=(n,d,w)=>p=>Math.abs(pl(n,d)(p))-w,shade=(c,k)=>c.map(v=>Math.min(1,v*k)),hx=h=>[16,8,0].map(q=>(parseInt(h.slice(1),16)>>q&255)/255);
const mixc=(a,b,k)=>a.map((v,q)=>v+(b[q]-v)*k),ss=(d,w)=>{const x=Math.max(0,Math.min(1,.5+d/w));return x*x*(3-2*x)},on=(under,over,d,w=.007)=>mixc(over,under,ss(d,w));
// ---- head ----
add('face',su(.012,H.face,H.ears),[[-.13,hc[1]-.16,-.14],[.13,hc[1]+.16,.18]],p=>{const x=p[0]/s,y=(p[1]-hc[1])/s,z=p[2]-hc[2];if((x/.0225)**2+((y+.0645)/.0125)**2<1&&z>.08)return'#a4553c';const ck=Math.max(0,1-Math.hypot(Math.abs(x)-.052,y+.036)/.03)*.6,nz=Math.max(0,1-Math.hypot(x,y+.027)/.022)*(z>.1?.6:0),k=Math.max(ck,nz);let c=[SK[0]+k*.08,SK[1]-k*.16,SK[2]-k*.12];return c},'head',{h:.0046,mr:[0,.55,0,1]});
add('neck',i(H.neck,pl([0,1,0],hc[1]-.05)),[[-.1,1.38,-.11],[.1,hc[1]-.03,.09]],SK,['chest','neck','head'],{h:.0095,mr:[0,.55,0,1]});
// hair: short at the sides, everything else thrown up and back
const hairOpen=A(su(.026,ell([0,-.04,.118],[.079,.094,.088]),box([0,-.14,.04],[.12,.05,.1],.02),mir(ell([.098,-.04,.034],[.028,.036,.03])),mir(ell([.09,-.012,-.004],[.018,.026,.018]))));
const comb=p=>-.003*Math.abs(Math.sin(p[0]*70+Math.sin((p[1]-hc[1])*26)*1.4)),hairB=su(.04,off(H.skull,.013),A(ell([0,.06,.01],[.076,.07,.085])));
const hC=(k=1)=>(p,n)=>shade(HO,k*(.72+.4*Math.max(0,n[1])));
add('hair',sub(disp(hairB,comb),hairOpen,.008),[[-.14,hc[1]-.13,-.17],[.14,hc[1]+.2,.15]],hC(.9),'head',{h:.0064,mr:[0,.45]});
[['qf',[[0,.085,.075],[0,.15,.1],[-.005,.225,.065],[-.01,.27,-.02],[-.01,.26,-.09]],.05,1.05],['qf',[[.03,.08,.075],[.045,.14,.085],[.055,.2,.045],[.055,.235,-.04],[.06,.22,-.11]],.042,.95],['qf',[[-.03,.08,.075],[-.045,.135,.09],[-.06,.19,.055],[-.065,.23,-.02],[-.075,.225,-.09]],.042,1.12],['qf',[[.055,.07,.055],[.08,.11,.05],[.092,.15,.0],[.095,.165,-.07]],.034,1.1],['qf',[[-.055,.07,.055],[-.08,.1,.055],[-.096,.135,.01],[-.1,.15,-.06]],.034,.95],
 ['qb',[[0,.1,.0],[.01,.17,-.05],[.01,.21,-.13],[.015,.2,-.22]],.046,.98],['qb',[[.04,.09,-.02],[.06,.13,-.08],[.07,.15,-.15],[.085,.14,-.22]],.036,1.1],['qb',[[-.04,.09,-.02],[-.06,.13,-.08],[-.075,.15,-.15],[-.085,.13,-.22]],.036,.9],['qb',[[0,.06,-.07],[.0,.09,-.13],[-.005,.09,-.19],[0,.06,-.25]],.038,1.05],['qb',[[.03,.0,-.08],[.04,.0,-.13],[.045,-.02,-.17],[.05,-.05,-.2]],.03,.9],['qb',[[-.03,.0,-.08],[-.04,.0,-.13],[-.045,-.02,-.17],[-.055,-.045,-.2]],.03,1]].forEach(([b,p,w,k],q)=>{p.unshift(p[0].map((v,m)=>v-(p[1][m]-v)*.7-(m===2?.012:0)));P.push({n:'quiff'+q,raw:S.blade(p.map(a=>[a[0]*s,a[1]*s+hc[1],a[2]*s+hc[2]]),w*s,.019*s,[0,1,.35]),b,ao:.96,mr:[0,.42],c:hC(k*1.08)})});
for(const m of[1,-1]){P.push({n:'burn'+m,raw:S.blade([[m*.084,.02,.03],[m*.087,-.02,.038],[m*.08,-.055,.052],[m*.068,-.075,.068]].map(a=>[a[0]*s,a[1]*s+hc[1],a[2]*s+hc[2]]),.017*s,.006,[0,0,1]),b:'head',ao:.95,mr:[0,.45],c:hC(.85)});
 // the moustache: two great curls
 [[[[.0,-.047,.106],[.028,-.056,.114],[.062,-.056,.102],[.092,-.032,.087],[.098,.0,.08],[.083,.01,.084]],.0175,1.1],[[[.002,-.05,.105],[.03,-.066,.108],[.058,-.07,.096],[.08,-.055,.086]],.0135,.85]].forEach(([p,w,k],q)=>P.push({n:'mo'+m+q,raw:S.blade(p.map(a=>[a[0]*m*s,a[1]*s+hc[1],a[2]*s+hc[2]]),w*s,.0115*s,[0,1,0],30),b:m>0?'muL':'muR',ao:1,mr:[0,.42],c:hC(k)}))}
// brows over the goggles
for(const m of[1,-1])P.push({n:'br'+m,raw:S.blade([[m*.012,.05,.104],[m*.038,.063,.104],[m*.068,.06,.088],[m*.086,.044,.07]].map(a=>[a[0]*s,a[1]*s+hc[1],a[2]*s+hc[2]]),.0105*s,.0065*s,[0,1,0]),b:'head',ao:1,mr:[0,.45],c:hC(.8)});
// goggles
const gx=.0385,gy=.007,gz=.083,G=f=>A(mir(rot(f,[gx,gy,gz],[0,13,0])));
add('cup',G(u(sub(cyl([gx,gy,gz+.002],.0375,.0215,2,.006),cyl([gx,gy,gz+.022],.0305,.014,2,.002)),tor([gx,gy,gz+.02],.0335,.0048,2),sph([gx+.036,gy+.004,gz],.008))),[[-.11,hc[1]-.05,.06],[.11,hc[1]+.07,.16]],(p,n)=>{const z=(p[2]-hc[2])/s;return z>gz+.013-Math.abs(p[0]/s-gx)*.3?CR:GO},'head',{h:.0042,mr:p=>(p[2]-hc[2])/s>gz+.013?[.1,.35]:[.75,.3]});
const lens=G(ell([gx,gy,gz+.0135],[.0315,.0315,.0125]));
add('lens',lens,[[-.1,hc[1]-.04,.08],[.1,hc[1]+.06,.16]],'#0f5f66','head',{h:.0052,mr:[.05,.08]});
add('bridge',A(cap([-.008,gy+.006,gz+.018],[.008,gy+.006,gz+.018],.0062)),[[-.03,hc[1]-.01,.08],[.03,hc[1]+.04,.15]],LE,'head',{h:.0045,mr:[0,.5]});
add('gstrap',sis(.004,off(su(.02,hairB,H.skull),.0075),p=>-off(H.skull,.0)(p),A(rot(slab([0,1,0],.006,.0135),[0,0,0],[-5,0,0])),p=>p[2]-hc[2]-.075),[[-.14,hc[1]-.06,-.18],[.14,hc[1]+.07,.11]],p=>on(hx(LE),hx('#a5673a'),Math.abs((p[1]-hc[1])/s-.006-(p[2]-hc[2])/s*.087)-.0045,.005),'head',{h:.0056,mr:[0,.6]});
// ---- flying jacket ----
const T0=off(H.torso,.019),fold=p=>.0042*Math.sin(p[1]*58+Math.abs(p[0])*20+Math.sin(p[0]*26+p[2]*18)*1.4)*(p[1]<1.23?1:.35);
const hole=su(.02,cap([0,1.5,.04],[0,1.75,.06],.066,.1),cap([0,1.52,-.02],[0,1.75,-.03],.06,.1));
const slf=mir(disp(off(su(.035,H.arm,H.fore),.017),p=>.0035*Math.sin(((Math.abs(p[0])-p[1])*46+Math.sin(p[2]*40)*1.2)))),cutW=H.onArm(p=>.085-p[1]);
add('jacket',i(su(.045,S.sub(disp(T0,fold),hole,.01),slf),p=>1.02-p[1],p=>Math.min(9,.0+cutW(p))),[[-.62,1.0,-.2],[.62,1.6,.21]],p=>{const q=Math.abs(p[0]);let c=mixc(hx(JK),hx(JD),Math.max(0,.6-(p[1]-1.0)*3));if(q>.2){const d=(q-j.sh[0])*.7071+(p[1]-j.sh[1])*.7071,back=p[2]-.0;const e=Math.abs(p[2]+.004+0*d)-.0;if(d>.0){c=on(c,hx(CR),Math.abs(p[2]+.006)-.0165,.007);c=on(c,hx(OR),Math.abs(p[2]+.006)-.0085,.006)}}return c},['hips','spine','chest','neck','uaL','uaR','faL','faR'],{h:.0118,k:32,mr:[.04,.5]});
// the flap across the chest, cream piping and two rows of buttons
const flap=p=>{const y=p[1],w=.052+Math.max(0,y-1.06)*.2;return Math.abs(p[0]+.004)-w},flF=sis(.006,off(disp(T0,fold),.0085),p=>-off(T0,-.004)(p),flap,p=>-p[2],p=>1.07-p[1],S.sub(p=>p[1]-1.6,hole,.0));
add('flap',flF,[[-.2,1.05,0],[.2,1.55,.24]],p=>on(hx('#6b4eae'),hx(CR),-flap(p)-.0095,.006),['spine','chest'],{h:.0078,k:26,mr:[.04,.5]});
const bt=[];for(let k=0;k<4;k++)for(const m of[1,-1]){const y=1.115+k*.082,x=m*(.028+k*.0145);let z=.25;for(let q=0;q<60;q++){const e=off(T0,.0085)([x,y,z]);if(e<.001)break;z-=e*.8}bt.push(ell([x,y,z+.002],[.0125,.0125,.0085]))}
add('buttons',u(...bt),[[-.11,1.08,.05],[.11,1.4,.24]],GO,['spine','chest'],{h:.0045,mr:[.85,.25]});
// wings on the chest, epaulettes
{const y=1.36,w=k=>[[.125,y,.0],[.16,y+.012,0],[.19,y+.03,0]];}
add('epau',mir(rot(sis(.004,off(H.arm,.026),p=>-off(H.arm,.01)(p),p=>1.44-p[1],p=>Math.abs(p[2]+.012)-.026),[0,0,0],[0,0,0])),[[.0-.33,1.43,-.06],[.33,1.56,.04]],p=>on(hx(OR),hx(CR),-(Math.abs(p[2]+.012)-.026)-.006,.005),['chest','uaL','uaR'],{h:.0062,mr:[0,.6]});
// shearling collar
const lump=p=>.007*(Math.sin(p[0]*88+Math.sin(p[1]*70)*1.3)*Math.sin(p[1]*92+Math.sin(p[2]*84)*1.2)*Math.sin(p[2]*90+p[0]*20));
const colr=su(.03,rot(tor([0,1.485,-.022],.108,.034),[0,1.485,-.02],[16,0,0]),mir(cap([.092,1.475,.05],[.05,1.385,.112],.036,.022)));
add('collar',disp(colr,lump),[[-.19,1.34,-.2],[.19,1.58,.18]],(p,n)=>shade(hx(CR),.93+.07*n[1]),['chest'],{h:.0078,mr:[0,.95]});
// ribbed waistband, belt with a brass compass, pouches
add('rib',disp(sis(.008,off(su(.05,H.belly,H.pelvis),.03),p=>-off(H.belly,.0)(p),slab([0,1,0],1.03,.036)),p=>.0028*Math.sin(Math.atan2(p[0],p[2])*46)),[[-.21,.98,-.19],[.21,1.08,.19]],JD,['hips','spine'],{h:.0085,mr:[0,.8]});
const bl=slab([0,1,.06],.972,.021);
add('belt',sis(.006,off(H.pelvis,.036),p=>-off(H.pelvis,.0)(p),bl),[[-.22,.93,-.2],[.22,1.02,.2]],p=>on(hx(LE),hx('#a5673a'),Math.abs(bl(p)+.021)-.003,.006),['hips'],{h:.0075,mr:[0,.5]});
const cz=.132;add('compass',u(cyl([0,.965,cz],.041,.011,2,.004),tor([0,.965,cz+.01],.037,.0062,2),sph([0,1.008,cz],.009)),[[-.06,.9,.09],[.06,1.03,.18]],p=>Math.hypot(p[0],p[1]-.965)<.031&&p[2]>cz?CR:GO,'hips',{h:.0042,mr:p=>Math.hypot(p[0],p[1]-.965)<.031?[0,.3]:[.85,.25]});
P.push({n:'needle',raw:S.blade([[-.018,.948,cz+.0145],[0,.965,cz+.0155],[.02,.984,cz+.0145]],.007,.003,[0,0,1]),b:'hips',ao:1,mr:[0,.4],c:OR});
add('pouch',mir(u(rot(box([.152,.945,.045],[.022,.042,.038],.012),[.152,.945,.045],[0,30,8]),rot(box([.157,.972,.048],[.024,.018,.042],.008),[.152,.945,.045],[0,30,8]))),[[-.23,.88,-.04],[.23,1.01,.13]],p=>p[1]>.955?LE:'#94562f','hips',{h:.0068,mr:[0,.55]});
// the hem of a long coat, worn away to sand
const tat=p=>{const a=Math.atan2(p[0],p[2]);return .87+.028*Math.sin(a*7+1)+.02*Math.sin(a*13)-p[1]};
const skirt=p=>{const t=Math.max(0,.975-p[1]);return(Math.hypot(p[0]*.86,p[2]*1.05)-(.137+t*.42+.006*Math.sin(Math.atan2(p[0],p[2])*9+p[1]*30)))*.85};
add('skirt',sis(.006,p=>Math.abs(skirt(p))-.0075,p=>p[1]-.985,tat),[[-.27,.8,-.25],[.27,1.0,.25]],p=>mixc(hx(JD),hx('#d9973a'),Math.max(0,Math.min(1,(.94-p[1])*16+.35*Math.sin(p[0]*60+p[2]*50)))),'hips',{h:.0092,mr:[0,.8]});
// ---- racing gauntlets ----
const g1=sub(cap([0,.02,0],[0,.185,0],.05,.081),cap([0,-.05,0],[0,.24,0],.03,.0735),.004);
add('gaunt',H.onArm(u(sis(.006,g1,p=>.0-p[1],p=>p[1]-(.178+.18*Math.max(0,p[0]))),tor([0,.014,0],.05,.0085))),[[-.68,.92,-.13],[.68,1.36,.13]],p=>OR,['faL','faR'],{h:.0085,mr:[.05,.42]});
add('gtrim',H.onArm(p=>{const y=p[1]-(.178+.18*Math.max(0,p[0]));return Math.hypot(Math.hypot(p[0],p[2])-.0795,y)-.009}),[[-.68,.92,-.13],[.68,1.38,.13]],CR,['faL','faR'],{h:.0064,mr:[0,.6]});
add('gstar',H.onArm(u(cyl([.066,.1,0],.024,.012,0,.004))),[[-.62,1.0,-.06],[.62,1.35,.06]],TE,['faL','faR'],{h:.005,mr:[.1,.2,.2]});
add('gloves',H.fist,[[-.82,.78,-.14],[.82,1.16,.16]],p=>{const y=((Math.abs(p[0])-j.wr[0])-(p[1]-j.wr[1]))/Math.SQRT2;return on(hx(OR),hx(OD),Math.abs(y-.075)-.0035,.006)},['haL','haR'],{h:.0066,mr:[.05,.45]});
// ---- scarf ----
const sr=p=>{const a=Math.atan2(p[0],p[2]);return .0055*Math.sin(a*8+p[1]*70)+.003*Math.sin(a*17-p[1]*40)};
add('scarf',su(.018,disp(rot(tor([0,1.535,.004],.079,.036),[0,1.53,0],[-13,0,5]),sr),disp(rot(tor([0,1.495,.012],.088,.03),[0,1.49,0],[-16,0,-6]),sr),ell([-.045,1.5,-.088],[.036,.034,.028])),[[-.17,1.42,-.17],[.17,1.62,.19]],p=>{const a=Math.atan2(p[0],p[2]),q=Math.abs(((a*3+p[1]*14)%1+1)%1-.5)*.12;return on(hx(TE),hx(CR),q-.007,.01)},['chest','neck'],{h:.0078,mr:[0,.8]});
const decals=[1,-1].map(m=>({n:m>0?'eyeL':'eyeR',b:'head',f:u(lens,pl([0,0,1],hc[2]+(gz+.012)*s)),c:[m*(gx+.0025)*s,hc[1]+gy*s,hc[2]+.16*s],s:[.06*s,.061*s],nx:14,ny:14,lift:.0016})).concat([Object.assign({},H.decals[2],{c:[0,hc[1]-.07*s,hc[2]+.16*s]})]);
for(const q of P)if(q.raw&&q.raw.V.some((v,k)=>v.some(x=>!isFinite(x))||q.raw.N[k].some(x=>!isFinite(x))))console.log('NaN in',q.n,q.raw.V.findIndex(v=>v.some(x=>!isFinite(x))));
require("./bake")('dusty',{bones:B,skin:K,parts:P,decals,pts:Object.assign({hc},j)});
