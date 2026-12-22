const S=require('./sdf'),{sis,mir,u,su,sub,i,off,cap,sph,ell,box,tor,cyl,pl,rot,disp}=S;
const o={hipX:.105,hipY:1.02,pel:1.06,kneeY:.55,ankY:.095,hipW:.148,spine:1.175,waist:.128,chest:1.325,chestW:.172,neck:1.57,head:1.64,shX:.2,shY:1.515,ua:.29,fa:.265,b:1.08,ab:1.0,hs:1.08,hand:1.3,face:{jaw:1.02,nose:1.3}};
const H=require('./human')(o),B=H.bones,K=H.skin,j=H.j,A=H.inHead,hc=H.hc,s=o.hs;
B.crown=['head',[0,hc[1]+.235,-.01]];for(const[n,x]of[['paL',1],['paR',-1]])B[n]=['chest',[x*.17,1.545,-.012]];
const GO='#ffbe3c',GD='#c57d17',IN='#33205e',ID='#241545',PU='#7d4fd0',PK='#ff5f86',SK='#7a4a32',CR='#fff0c4';
const P=[],add=(n,f,box,c,b,x={})=>P.push(Object.assign({n,f,box,c,b},x)),gold=[.72,.3],slab=(n,d,w)=>p=>Math.abs(pl(n,d)(p))-w;
add('face',su(.012,H.face,H.ears),[[-.12,hc[1]-.15,-.13],[.12,hc[1]+.15,.16]],(p)=>{const y=(p[1]-hc[1])/s,z=p[2]-hc[2];if((p[0]/s/.023)**2+((y+.0645)/.0128)**2<1&&z>.08)return'#5c2a26';const ck=Math.max(0,1-Math.hypot(Math.abs(p[0])-.05,y+.03)/.03)*.2;return[.5+ck*.1,.308-ck*.03,.212]},'head',{h:.0048,mr:[0,.5,0,1]});
add('eyes',H.eyes,[[-.08,hc[1]-.04,.03],[.08,hc[1]+.04,.14]],'#f7f1e6','head',{h:.006,mr:[0,.25],noAO:1});
add('neck',i(H.neck,pl([0,1,0],hc[1]-.05)),[[-.1,1.45,-.11],[.1,hc[1]-.03,.09]],SK,['chest','neck','head'],{h:.009,mr:[0,.5,0,1]});
// hair: a rounded crop of tight curls, with a clean hairline
const curl=p=>{const a=62,q=[p[0]*a,p[1]*a,(p[2])*a];return-.0052*(Math.sin(q[0]+Math.sin(q[1]*.9)*1.1)*Math.sin(q[1]+Math.sin(q[2])*1.1)*Math.sin(q[2]+Math.sin(q[0]*1.1)))};
const hair=sub(disp(su(.05,off(H.skull,.02),A(ell([0,.055,-.035],[.1,.095,.105]))),curl),A(su(.03,ell([0,-.03,.12],[.082,.088,.085]),box([0,-.13,.04],[.12,.06,.1],.02),mir(ell([.1,-.06,.03],[.03,.05,.035])))),.008);
add('hair',hair,[[-.14,hc[1]-.12,-.18],[.14,hc[1]+.2,.14]],(p,n)=>[.095+.05*Math.max(0,n[1]),.062+.03*Math.max(0,n[1]),.125+.07*Math.max(0,n[1])],'head',{h:.0075,mr:[0,.6]});
// circlet with a stone, and earrings
const band=A(rot(slab([0,1,0],.047,.0075),[0,0,0],[8,0,0]));
add('circlet',u(sis(.003,su(.05,off(H.skull,.027),A(ell([0,.055,-.035],[.104,.099,.109]))),p=>-off(H.skull,.004)(p),band,p=>hc[2]-.02-p[2]),A(mir(rot(cap([.012,.05,.108],[.0,.08,.106],.0055,.003),[0,.06,.1],[0,0,0])))),[[-.13,hc[1]+.0,-.03],[.13,hc[1]+.12,.16]],GO,'head',{h:.0046,mr:gold});
add('stone',A(ell([0,.054,.1095],[.0115,.015,.009])),[[-.03,hc[1]+.02,.08],[.03,hc[1]+.1,.16]],PK,'head',{h:.0036,mr:[.1,.06,.5],ao:1});
add('ears2',A(mir(u(sph([.088,-.045,-.004],.0085),cap([.088,-.058,-.004],[.089,-.082,-.004],.0055,.0085)))),[[-.12,hc[1]-.12,-.04],[.12,hc[1]-.02,.03]],GO,'head',{h:.0036,mr:gold});
// the floating crown
const cy=hc[1]+.235,R=.088,prong=[];for(let k=0;k<6;k++){const a=k/6*6.2832,x=Math.sin(a),z=Math.cos(a);prong.push([x,z])}
const ringY=y=>[0,cy+y,-.01];
const cr=u(sis(.003,cyl(ringY(0),R+.006,.024,1,.004),p=>-cyl(ringY(0),R-.004,.1)(p)),tor(ringY(-.024),R+.002,.0075),tor(ringY(.022),R+.002,.005),...prong.map(([x,z])=>cap([x*R,cy+.02,z*R-.01],[x*(R+.02),cy+.098,z*(R+.02)-.01],.0125,.0035)),...prong.map((_,k)=>{const a=(k+.5)/6*6.2832,x=Math.sin(a),z=Math.cos(a);return cap([x*R,cy+.018,z*R-.01],[x*(R+.008),cy+.052,z*(R+.008)-.01],.013,.003)}));
add('crown',cr,[[-.13,cy-.05,-.14],[.13,cy+.13,.12]],GO,'crown',{h:.0047,mr:gold});
add('gems',u(...prong.map(([x,z])=>sph([x*(R+.021),cy+.107,z*(R+.021)-.01],.0125)),...prong.map(([x,z])=>sph([x*(R+.007),cy,z*(R+.007)-.01],.0088))),[[-.14,cy-.03,-.14],[.14,cy+.13,.13]],p=>p[1]>cy+.05?PK:CR,'crown',{h:.0045,mr:[.05,.1,.45],ao:1});
// the suit under the armour
const suit=su(.045,off(H.torso,.004),mir(off(su(.03,H.arm,H.fore),.005)),off(H.pelvis,.004));
add('suit',sub(suit,cap([0,1.56,.03],[0,1.75,.03],.05,.08),.01),[[-.62,.94,-.18],[.62,1.66,.18]],p=>{const q=Math.abs(p[0]);return q>.27&&Math.abs((q-1.7+p[1])%.045)<.006?PU:IN},['hips','spine','chest','neck','uaL','uaR','faL','faR','haL','haR'],{h:.0125,k:32,mr:[.05,.5]});
add('legs',i(su(.05,off(H.pelvis,.003),off(H.legs,.006)),p=>.11-p[1],p=>p[1]-1.08),[[-.26,.09,-.18],[.26,1.1,.16]],p=>Math.abs(Math.abs(p[0])-(.165-(1-p[1])*.03))<.005&&p[1]>.6?PU:ID,['hips','thL','thR','shL','shR'],{h:.0125,k:34,mr:[.05,.5]});
// cuirass: a sculpted shell with a raised ridge and a star
const shell=su(.05,off(H.torso,.017),mir(ell([.082,1.425,.082],[.078,.062,.05])),cap([0,1.2,.1],[0,1.45,.118],.01,.016));
const neckcut=su(.02,cap([0,1.56,.05],[0,1.8,.07],.075,.12),cap([0,1.54,-.03],[0,1.8,-.05],.07,.12)),armcut=mir(ell([.235,1.5,-.01],[.082,.105,.13]));
const cu=S.sub(S.sub(sis(.008,shell,p=>-off(H.torso,.003)(p),p=>1.2+Math.max(0,.05-Math.abs(p[0]))*-.9+Math.max(0,-p[2])*.0-p[1],p=>p[1]-1.575),neckcut,.012),armcut,.012);
const plates=p=>{const a=p[1]-1.33+Math.abs(p[0])*.35;const q=Math.abs(p[0]);if(a<0)return .0045*Math.max(0,Math.sin(a*62));if(p[2]<.03)return 0;const an=Math.atan2(p[0],p[1]-1.452),d=Math.hypot(p[0],p[1]-1.452);return d>.035&&d<.2?.0042*Math.max(0,Math.cos(an*12)-.55)*2:0};
add('cuirass',disp(cu,plates),[[-.26,1.13,-.2],[.26,1.6,.21]],p=>GO,['spine','chest'],{h:.0108,k:22,mr:gold});
const star=(c,r,h,n=5,k=.45)=>p=>{const x=p[0]-c[0],y=p[1]-c[1],z=p[2]-c[2];let a=Math.atan2(x,y),q=6.2832/n;a=Math.abs(((a%q)+q*1.5)%q-q/2);const d=Math.hypot(x,y),X=d*Math.cos(a),Y=d*Math.sin(a),ix=r*k*Math.cos(q/2),iy=r*k*Math.sin(q/2),l=Math.hypot(r-ix,iy),e=((X-ix)*iy+(Y-iy)*(r-ix))/l;return Math.max(e,Math.abs(z)-h*(1-.75*d/r))*.8};
add('neckrim',sis(.004,off(neckcut,.013),p=>-off(neckcut,.001)(p),off(shell,.005),p=>-off(H.torso,.004)(p),p=>1.42-p[1]),[[-.2,1.4,-.18],[.2,1.6,.2]],CR,['chest'],{h:.0056,mr:[.6,.3]});
add('gemC',ell([0,1.452,.148],[.017,.023,.014]),[[-.04,1.4,.11],[.04,1.5,.18]],PK,'chest',{h:.0045,mr:[.1,.06,.6],ao:1});
// belt, star buckle, hip plates
add('belt',sis(.006,off(H.belly,.026),p=>-off(H.belly,.003)(p),slab([0,1,.12],1.105,.026)),[[-.2,1.04,-.17],[.2,1.18,.17]],CR,['hips','spine'],{h:.007,mr:[.1,.5]});
add('buckle',u(cyl([0,1.093,.132],.058,.013,2,.005),tor([0,1.093,.143],.052,.0065,2)),[[-.08,1.02,.1],[.08,1.17,.17]],GO,'hips',{h:.005,mr:gold});
add('star',star([0,1.093,.148],.043,.012),[[-.06,1.03,.12],[.06,1.15,.18]],IN,'hips',{h:.0038,mr:[.4,.2]});
const plate=(c,r,e,t=.011)=>rot(sis(.01,p=>Math.abs(ell(c,r)(p))-t,p=>c[2]-r[2]*2-p[2],p=>p[1]-c[1]-r[1]*.75,p=>c[0]+.0-p[0]),c,e);
const thp=mir(sis(.006,off(H.legs,.034),p=>-off(H.legs,.012)(p),p=>p[1]-1.02,p=>(.78+Math.abs(Math.atan2(p[0]-.115,p[2]+.0)-.9)*.1)-p[1],p=>.07-(p[0]-.115)*.75-p[2]*.62));
add('tasset',thp,[[-.27,.74,-.15],[.27,1.04,.17]],p=>p[1]<.815?CR:GO,['thL','thR'],{h:.0068,mr:gold});
// greaves with a pointed knee, and sabatons
const kn=j.knee,sh0=off(H.legs,.021);
const greave=mir(u(sis(.006,sh0,p=>-off(H.legs,.006)(p),p=>.115-p[1],p=>p[1]-(.5+Math.max(0,p[2]+.03)*.45)),sis(.012,ell([kn[0],kn[1]+.005,.05],[.056,.075,.05]),p=>.012-p[2]),cap([kn[0],kn[1]+.02,.085],[kn[0],kn[1]+.115,.082],.014,.003),cap([j.ank[0],.16,.052],[kn[0],.48,.075],.006,.01)));
add('greave',greave,[[-.24,.1,-.15],[.24,.7,.13]],p=>p[1]<.145?CR:GO,['shL','shR'],{h:.0115,mr:gold});
const ax=j.ank[0],sab=mir(su(.03,cap([ax,.11,-.03],[ax,.07,-.035],.056,.057),cap([ax,.045,-.055],[ax+.004,.042,.07],.048,.05),ell([ax+.008,.036,.145],[.044,.034,.075])));
add('sab',i(disp(sab,p=>p[2]>.02&&p[2]<.15?-.0028*Math.max(0,Math.sin(p[2]*120)):0),p=>.004-p[1]),[[-.21,-.01,-.15],[.21,.19,.25]],p=>p[1]<.02?ID:GO,['ftL','ftR'],{h:.0075,mr:gold});
// flared gauntlets, a clock dial on the back
const g1=sub(cap([0,.0,0],[0,.18,0],.044,.072),cap([0,-.05,0],[0,.24,0],.032,.063),.004);
add('gaunt',H.onArm(u(sis(.006,g1,p=>.0-p[1],p=>p[1]-(.165+.05*Math.max(0,p[0]*14))),tor([0,.005,0],.044,.0085),cap([.05,.03,0],[.083,.2,0],.008,.012))),[[-.64,.95,-.13],[.64,1.42,.13]],GO,['faL','faR'],{h:.0086,mr:gold});
add('dial',H.onArm(u(cyl([.062,.095,0],.03,.01,0,.004))),[[-.6,1.0,-.06],[.6,1.3,.06]],CR,['faL','faR'],{h:.0045,mr:[.2,.3]});
add('gloves',H.fist,[[-.78,.84,-.13],[.78,1.18,.14]],CR,['haL','haR'],{h:.0062,mr:[.05,.42]});
add('knuck',mir(rot(box([j.wr[0]+.012+.0,j.wr[1]-.066,.016],[.012,.05,.05],.008),[j.wr[0],j.wr[1],.016],[0,0,45])),[[-.78,.84,-.1],[.78,1.18,.14]],GO,['haL','haR'],{h:.0055,mr:gold});
// pauldrons: three stacked wings of plate
const pa=[];for(let k=0;k<3;k++){const c=[.225+k*.022,1.525-k*.052,-.012],r=[.108-k*.008,.082,.108-k*.007];pa.push(sis(.008,p=>Math.abs(ell(c,r)(p))-.0065,p=>c[1]-.018-k*.004-p[1]-(p[0]-c[0])*.12,p=>.165+k*.018-p[0]))}
const wing=S.blade([[.19,1.58,-.01],[.27,1.64,-.015],[.335,1.7,-.025],[.39,1.79,-.045]],.05,.014,[0,1,0]);
add('pauld',mir(u(...pa,cap([.2,1.6,-.012],[.31,1.555,-.012],.012,.009))),[[-.4,1.34,-.16],[.4,1.66,.14]],(p,n)=>GO,['paL','paR'],{h:.0112,mr:gold,k:60});
K.paL=[[.17,1.545,-.01],[.33,1.5,-.01],.08];K.paR=[[-.17,1.545,-.01],[-.33,1.5,-.01],.08];
P.find(p=>p.n==='pauld').b=['paL','paR'];
for(const m of[1,-1]){const w=S.blade([[.2,1.575,-.03],[.285,1.625,-.04],[.35,1.69,-.055],[.4,1.8,-.09]].map(q=>[q[0]*m,q[1],q[2]]),.046,.013,[0,0,1]);P.push({n:'fin'+m,raw:w,b:m>0?'paL':'paR',ao:.95,mr:gold,c:GO})}
// high collar behind the head
const co=sis(.006,p=>Math.abs(S.sc(cyl([0,1.68,-.03],.155,.16),[0,1.68,-.03],[1,1,.86])(p))-.0065,p=>p[2]+.045-Math.abs(p[0])*.35,p=>1.55-p[1],p=>p[1]-(1.735+Math.abs(p[0])*.42-Math.max(0,-p[2]-.1)*.4));
add('collar',S.disp(co,p=>0),[[-.2,1.53,-.2],[.2,1.86,.06]],(p,n)=>{const e=1.735+Math.abs(p[0])*.42-Math.max(0,-p[2]-.1)*.4-p[1];return e<.014?GO:n[2]>0?PK:PU},'chest',{h:.0072,mr:p=>[.0,.55]});
require("./bake")('nova',{bones:B,skin:K,parts:P,decals:H.decals,pts:Object.assign({hc},j)});
