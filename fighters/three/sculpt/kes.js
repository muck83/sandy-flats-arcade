const S=require('./sdf'),{sis,mir,u,su,sub,i,off,cap,sph,ell,box,tor,cyl,pl,rot}=S;
const o={hipX:.088,hipY:.95,pel:.985,kneeY:.515,ankY:.085,hipW:.118,spine:1.07,waist:.1,chest:1.2,chestW:.128,neck:1.425,head:1.485,shX:.152,shY:1.375,ua:.265,fa:.245,b:.86,ab:.72,hs:1.03,hand:1.08,face:{jaw:.9,nose:.95}};
const H=require('./human')(o),B=H.bones,K=H.skin,j=H.j,A=H.inHead,hc=H.hc,s=o.hs;
for(const[n,p]of[['c1',[0,hc[1]+.1,-.06]],['c2',[0,hc[1]+.05,-.09]],['c3',[0,hc[1]-.01,-.1]]])B[n]=['head',p];
const TE='#12b8a4',TD='#0b7f78',NV='#26357e',CR='#f6e7bf',RD='#ee3550',GO='#f2b02e',SK='#a9683f',LE='#6a3c26';
const mirB=(n)=>[n+'L',n+'R'],P=[];const add=(n,f,box,c,b,x={})=>P.push(Object.assign({n,f,box,c,b},x));
const vest=S.off(H.torso,.007),slab=(n,d,w)=>p=>Math.abs(S.pl(n,d)(p))-w;
// face, neck
add('face',su(.012,H.face,H.ears),[[-.11,hc[1]-.14,-.12],[.11,hc[1]+.14,.15]],(p,n)=>{const y=(p[1]-hc[1])/s,z=p[2]-hc[2];if((p[0]/s/.0225)**2+((y+.0645)/.0125)**2<1&&z>.08)return'#96503c';const ck=Math.max(0,1-Math.hypot(Math.abs(p[0])-.047,y+.03)/.03)*.25;return[.663+ck*.1,.408-ck*.07,.247-ck*.03]},'head',{h:.0042,mr:[0,.6,0,1]});
add('eyes',H.eyes,[[-.07,hc[1]-.03,.04],[.07,hc[1]+.03,.13]],'#f7f1e6','head',{h:.006,mr:[0,.25],noAO:1});
add('neck',i(H.neck,pl([0,1,0],hc[1]-.05)),[[-.08,1.33,-.09],[.08,hc[1]-.03,.08]],SK,['chest','neck','head'],{h:.009,mr:[0,.62,0,1]});
// aviator cap, following the skull, open at the face
const cap0=S.off(H.skull,.013),open=A(su(.02,ell([0,-.035,.115],[.068,.085,.085]),box([0,-.12,.08],[.06,.08,.07],.02)));
const flap=A(mir(ell([.081,-.045,.0],[.013,.05,.034])));
const capF=sub(su(.02,i(cap0,p=>-(p[1]-hc[1]+.075)),flap),open,.012);
add('cap',capF,[[-.12,hc[1]-.13,-.14],[.12,hc[1]+.15,.12]],(p)=>Math.abs(p[0])<.007?'#0a6b66':TE,'head',{h:.0055,mr:[0,.8]});
const rim=S.i(S.off(cap0,.006),p=>-S.off(cap0,-.004)(p),p=>S.off(open,.013)(p));
add('rim',sis(.004,S.off(cap0,.006),p=>-S.off(cap0,-.004)(p),p=>S.off(open,.014)(p),p=>-open(p)),[[-.12,hc[1]-.1,-.03],[.12,hc[1]+.12,.13]],GO,'head',{h:.0045,mr:[.7,.35]});
// goggles pushed up on the brow
const gy=.077,gz=.082,gl=(f)=>A(mir(rot(f,[.036,gy,gz],[-32,14,0])));
add('gogs',u(gl(sub(cyl([.036,gy,gz],.031,.017,2,.005),cyl([.036,gy,gz+.012],.0235,.014,2,.002))),A(cap([-.012,gy+.004,gz+.012],[.012,gy+.004,gz+.012],.006))),[[-.1,hc[1]+.03,.04],[.1,hc[1]+.13,.15]],GO,'head',{h:.0042,mr:[.85,.28]});
add('lens',gl(ell([.036,gy,gz+.002],[.0245,.0245,.0135])),[[-.09,hc[1]+.03,.04],[.09,hc[1]+.13,.14]],'#39b7ff','head',{h:.005,mr:[.1,.06,.35]});
add('strap',sis(.005,S.off(cap0,.008),p=>-cap0(p)+.002,A(rot(slab([0,1,0],.052,.011),[0,0,0],[16,0,0])),p=>p[2]-hc[2]-.05),[[-.12,hc[1]-.02,-.14],[.12,hc[1]+.12,.09]],LE,'head',{h:.0045,mr:[0,.7]});
// crest: long swept kite blades
[['c1',[[0,.07,.05],[0,.15,-.06],[0,.215,-.2],[0,.3,-.33]],.05,RD],['c1',[[.03,.075,.02],[.042,.13,-.09],[.055,.17,-.2],[.05,.24,-.3]],.036,TE],['c1',[[-.03,.075,.02],[-.042,.13,-.09],[-.055,.17,-.2],[-.05,.24,-.3]],.036,TE],['c2',[[0,.05,-.04],[0,.09,-.17],[0,.11,-.29],[0,.17,-.42]],.05,RD],['c2',[[.045,.03,-.04],[.075,.055,-.14],[.09,.06,-.22],[.1,.1,-.32]],.034,TD],['c2',[[-.045,.03,-.04],[-.075,.055,-.14],[-.09,.06,-.22],[-.1,.1,-.32]],.034,TD],['c3',[[0,0,-.05],[0,0,-.16],[0,-.02,-.26],[0,0,-.36]],.042,TE],['c3',[[.03,-.035,-.05],[.05,-.045,-.14],[.055,-.065,-.21],[.06,-.06,-.28]],.03,RD],['c3',[[-.03,-.035,-.05],[-.05,-.045,-.14],[-.055,-.065,-.21],[-.06,-.06,-.28]],.03,RD]].forEach(([b,p,w,c],k)=>{p=p.map(a=>[a[0],a[1]+hc[1],a[2]+hc[2]]);const cc=[16,8,0].map(q=>(parseInt(c.slice(1),16)>>q&255)/255);
 P.push({n:'crest'+k,raw:S.blade(p,w*.8,.0125,[0,1,0]),b,ao:.95,mr:[0,.55],c:q=>{const t=Math.min(1,Math.max(0,(p[0][2]-q[2])/.38));return cc.map(x=>x*(.72+.45*t))}})});
// tunic with short sleeves, collar
const sleeve=i(S.off(H.arm,.011),pl([1,-1,0],(j.sh[0]-j.sh[1])/Math.SQRT2+.125));
const tun=su(.045,sub(S.off(H.torso,.006),pl([0,1,0],1.01),.01),mir(sleeve));
add('tunic',sub(tun,cap([0,1.4,.03],[0,1.6,.04],.052,.09),.01),[[-.33,.98,-.16],[.33,1.5,.17]],p=>{if(p[1]<1.04)return CR;return TE},['hips','spine','chest','neck','uaL','uaR'],{h:.0085,k:30,mr:[0,.82]});
add('shirt',sis(.004,S.off(H.torso,.0105),p=>-S.off(H.torso,-.004)(p),p=>1.07-p[1],p=>-p[2],p=>(Math.abs(p[0])-(p[1]-1.06)*.17)*.98,sub(p=>p[1]-1.5,cap([0,1.4,.03],[0,1.6,.04],.052,.09))),[[-.09,1.05,0],[.09,1.5,.17]],CR,['spine','chest'],{h:.0055,mr:[0,.85]});
add('cuff',mir(sis(.006,S.off(H.arm,.019),p=>-S.off(H.arm,.002)(p),p=>Math.abs(((p[0]-j.sh[0])-(p[1]-j.sh[1]))/Math.SQRT2-.118)-.011)),[[-.33,1.2,-.1],[.33,1.36,.1]],RD,['uaL','uaR'],{h:.006,mr:[0,.7]});
// harness: two straps and a gold wind-rose
const cross=u(slab([1,.62,0],.62*1.215/1.1766,.0145),slab([-1,.62,0],.62*1.215/1.1766,.0145));
add('harness',sis(.006,S.off(H.torso,.0175),p=>-S.off(H.torso,.004)(p),cross,p=>1.06-p[1],p=>p[1]-1.43),[[-.17,1.04,-.16],[.17,1.45,.17]],LE,['spine','chest'],{h:.006,mr:[0,.55]});
add('rose',u(cyl([0,1.215,.112],.036,.012,2,.005),tor([0,1.215,.123],.024,.005,2),sph([0,1.215,.122],.011)),[[-.05,1.16,.08],[.05,1.27,.15]],GO,'chest',{h:.0045,mr:[.9,.25]});
// belt
add('belt',sis(.006,S.off(H.belly,.02),p=>-S.off(H.belly,.002)(p),slab([0,1,.1],1.012,.021)),[[-.17,.97,-.15],[.17,1.06,.15]],LE,['hips','spine'],{h:.0065,mr:[0,.5]});
add('buckle',box([0,1.008,.108],[.03,.024,.01],.007),[[-.05,.96,.08],[.05,1.05,.14]],GO,'hips',{h:.005,mr:[.9,.25]});
add('pouch',mir(rot(box([.125,.965,.02],[.02,.036,.034],.012),[.125,.965,.02],[0,0,8])),[[-.18,.9,-.05],[.18,1.03,.09]],'#8d5632','hips',{h:.007,mr:[0,.6]});
// trousers, a little loose, gathered at the shin
const ps=.016,fold=p=>.0035*Math.sin(p[1]*78+Math.sin(p[0]*30)*2+p[2]*22)*(p[1]<.62?1:.35);
const tr=su(.05,S.off(H.pelvis,.01),S.disp(S.off(H.legs,ps),fold));
add('pants',i(tr,p=>.27-p[1],p=>p[1]-1.03),[[-.23,.25,-.17],[.23,1.05,.15]],(p)=>{const side=Math.abs(p[0])>.09+(.95-p[1])*.045+.05&&0;return side?TE:[.15*(.8+p[1]*.35),.21*(.8+p[1]*.35),.5*(.8+p[1]*.35)]},['hips','thL','thR','shL','shR'],{h:.0095,k:34,mr:[0,.85]});
// red shin wraps
const wrap=mir(S.disp(i(S.off(H.legs,.013),p=>.1-p[1],p=>p[1]-.3),p=>.0035*Math.abs(Math.sin((p[1]+p[0]*.35*Math.sign(p[2]))*95))));
add('wraps',wrap,[[-.2,.08,-.12],[.2,.33,.1]],RD,['shL','shR'],{h:.0065,mr:[0,.8]});
// soft boots
const ax=j.ank[0],boot=mir(su(.035,cap([ax,.1,-.03],[ax,.065,-.03],.046,.047),cap([ax,.04,-.045],[ax+.004,.036,.06],.041,.044),ell([ax+.008,.034,.115],[.045,.032,.06]))),sole=p=>p[1]-.004;
add('boots',i(boot,p=>.004-p[1]),[[-.18,-.01,-.13],[.18,.17,.2]],p=>p[1]<.021?LE:CR,['ftL','ftR'],{h:.0075,mr:[0,.75]});
add('cuffs',mir(tor([ax,.123,-.026],.044,.0125)),[[-.18,.1,-.1],[.18,.15,.05]],GO,['ftL','ftR'],{h:.006,mr:[.6,.4]});
// bare forearms, bracers, gloves
add('skinarm',mir(su(.03,H.arm,H.fore)),[[-.52,.99,-.11],[.52,1.42,.1]],SK,['uaL','faL','uaR','faR','haL','haR'],{h:.0085,k:40,mr:[0,.58,0,.7]});
const br=f=>H.onArm(f);
add('bracer',br(sub(cap([0,.02,0],[0,.125,0],.041,.05),cap([0,.0,0],[0,.2,0],.028,.036))),[[-.5,.98,-.09],[.5,1.2,.09]],p=>LE,['faL','faR'],{h:.0062,mr:[0,.5]});
add('bands',br(u(tor([0,.03,0],.041,.006),tor([0,.118,0],.048,.006),box([.04,.075,0],[.012,.05,.012],.006))),[[-.5,.98,-.09],[.5,1.2,.09]],GO,['faL','faR'],{h:.0052,mr:[.9,.28]});
add('gloves',H.fist,[[-.68,.82,-.1],[.68,1.08,.12]],p=>'#f0b83c',['haL','haR'],{h:.0052,mr:[0,.55]});
// scarf
add('scarf',su(.02,S.disp(rot(tor([0,1.418,-.002],.073,.029),[0,1.418,0],[-10,0,3]),p=>.004*Math.sin(Math.atan2(p[0],p[2])*9+p[1]*90)),ell([.03,1.4,.085],[.026,.022,.02])),[[-.13,1.35,-.13],[.13,1.48,.13]],RD,['chest','neck'],{h:.0068,mr:[0,.85]});
require("./bake")('kes',{bones:B,skin:K,parts:P,decals:H.decals,pts:Object.assign({hc},j)});
