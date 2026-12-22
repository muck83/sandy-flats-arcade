// Vee Vale, the Sign Painter: a square frame, wild hair dipped in paint, square yellow glasses and a brush as tall as they are
const S=require('./sdf'),{sis,mir,u,su,sub,i,off,cap,sph,ell,box,tor,cyl,pl,rot,disp}=S;
const o={hipX:.105,hipY:.9,pel:.935,kneeY:.49,ankY:.09,hipW:.146,spine:1.035,waist:.138,chest:1.155,chestW:.158,neck:1.385,head:1.44,shX:.186,shY:1.335,ua:.262,fa:.25,b:1,ab:.9,hs:1.14,hand:1.42,face:{jaw:1.1,nose:1.12}};
const H=require('./human')(o),B=H.bones,K=H.skin,j=H.j,A=H.inHead,hc=H.hc,s=o.hs,P=[];
const CY='#17b9dc',CD='#0c7fa3',YE='#ffd62e',YD='#e8a516',PK='#ff6fc0',BL='#21d4ff',HA='#2a1638',WH='#fff6e6',SK='#85492f',LE='#5b3324',ME='#cfd6e2',WO='#d8954c',CO='#ff6a4d',BR='#f2b53a';
const hx=h=>[16,8,0].map(s=>(parseInt(h.slice(1),16)>>s&255)/255),mix=(a,b,t)=>{a=typeof a==='string'?hx(a):a;b=typeof b==='string'?hx(b):b;t=Math.max(0,Math.min(1,t));return a.map((v,k)=>v+(b[k]-v)*t)},ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const add=(n,f,bx,c,b,x={})=>P.push(Object.assign({n,f,box:bx,c,b},x)),slab=(n,d,w)=>p=>Math.abs(pl(n,d)(p))-w,cl=[0,.82],on=(f,x,y,z=.3)=>{for(let k=0;k<90;k++){const d=f([x,y,z]);if(d<.0003)break;z-=d*.8}return z},
 lr=(n,f,bx,c,b,x={})=>{const h=bx[1],l=bx[0];add(n+'L',f,[[.0005,l[1],l[2]],h],c,b.map(q=>q+'L'),x);add(n+'R',f,[l,[-.0005,h[1],h[2]]],c,b.map(q=>q+'R'),x)};
// paint everywhere: [x, y, z, size, colour], with runs below the big ones
const SP=[[.05,1.02,.14,.05,PK],[-.1,.93,.1,.045,WH],[.17,.78,.08,.055,YE],[.15,.6,.08,.05,PK],[.2,.5,.0,.04,WH],[.07,.68,.09,.03,BL],[-.13,.74,.1,.05,CO],[-.19,.62,.02,.045,YE],[-.12,.5,.08,.055,PK],[-.09,.36,.07,.035,WH],[.16,.36,.07,.045,CO],[.13,.27,-.06,.04,YE],[-.17,.28,-.04,.045,PK],[-.06,.85,-.13,.06,PK],[.1,.8,-.13,.05,WH],[.06,1.1,-.13,.045,YE],[-.17,.45,-.07,.04,WH],[.17,.62,-.09,.045,BL],[-.1,.66,-.1,.035,YE],[.02,.93,-.13,.03,CO],[-.06,1.2,.13,.028,YE],[.2,.9,-.04,.035,PK],[-.2,.9,.0,.035,BL]];
const splash=(p,base)=>{for(const[x,y,z,r,c]of SP){const a=p[0]-x,b=p[1]-y,d=p[2]-z,w=r*(1+.13*Math.sin(Math.atan2(b,a)*5+x*40)+.14*Math.sin(Math.atan2(b,a+d)*3+y*30));if(a*a+b*b+d*d<w*w)return c;if(r>.044&&b<0&&d*d<r*r)for(const[o,l]of[[-.5,1.6],[.42,2.1]])if(b>-r*l&&Math.abs(a-r*o)<r*.15)return c;const e=(x*97%1)*6.28,g=r*1.5;if(r>.036&&(a-Math.cos(e)*g)**2+(b-Math.sin(e)*g)**2+d*d<r*r*.09)return c}return base};
// ---- head
add('face',su(.012,H.face,H.ears),[[-.13,hc[1]-.16,-.14],[.13,hc[1]+.17,.17]],p=>{const x=Math.abs(p[0])/s,y=(p[1]-hc[1])/s,z=p[2]-hc[2];if((p[0]/s/.023)**2+((y+.0645)/.0128)**2<1&&z>.08)return'#8f3f3c';const q=Math.hypot(p[0]/s+.05,(y+.036)*1.8+(p[0]/s+.05)*.5);if(z>.03&&q<.021)return PK;if(z>.03&&Math.hypot(p[0]/s+.058,y+.054)<.0065)return PK;const ck=Math.max(0,1-Math.hypot(x-.047,y+.03)/.03)*.3;return[.545+ck*.16,.305-ck*.02,.2]},'head',{h:.0055,mr:[0,.52,0,1]});
add('eyes',H.eyes,[[-.09,hc[1]-.04,.03],[.09,hc[1]+.05,.15]],'#f9f3ea','head',{h:.006,mr:[0,.25],noAO:1});
add('neck',i(H.neck,pl([0,1,0],hc[1]-.05)),[[-.1,1.28,-.11],[.1,hc[1]-.03,.1]],SK,['chest','neck','head'],{h:.0095,mr:[0,.55,0,1]});
// hair: shaved at the sides, an explosion on top, every spike dipped in a different tin
const cut=A(u(su(.03,ell([0,-.035,.12],[.085,.092,.085]),box([0,-.13,.04],[.13,.065,.12],.02)),mir(ell([.1,-.03,.03],[.04,.07,.05]))));
add('fade',sub(off(H.skull,s*.0085),cut,.006),[[-.13,hc[1]-.12,-.15],[.13,hc[1]+.16,.14]],(p,n)=>mix(SK,HA,ss(-.08,.02,p[1]-hc[1])),'head',{h:.0075,mr:[0,.75]});
const top=su(.03,A(ell([0,.075,-.01],[.082,.062,.1])),A(ell([0,.02,-.075],[.06,.08,.045])));
add('mop',disp(top,p=>-.005*Math.abs(Math.sin(p[0]*70+p[1]*20)*Math.sin(p[2]*55))),[[-.14,hc[1]-.09,-.17],[.14,hc[1]+.18,.12]],HA,'head',{h:.0075,mr:[0,.6]});
B.h1=['head',A&&[0,hc[1]+.08,.05]];B.h2=['head',[0,hc[1]+.1,-.03]];B.h3=['head',[0,hc[1]+.03,-.09]];
const spikes=[ // bone, from, bend, tip, width, colour
 ['h1',[.015,.1,.07],[.05,.17,.125],[.03,.2,.235],.043,PK],['h1',[-.035,.1,.065],[-.075,.185,.1],[-.1,.235,.19],.043,YE],['h1',[.06,.095,.035],[.13,.16,.07],[.205,.18,.12],.04,BL],['h1',[-.065,.085,.03],[-.14,.14,.04],[-.225,.145,.075],.04,CO],
 ['h2',[.0,.12,.02],[.015,.22,.03],[.055,.325,.055],.05,YE],['h2',[-.045,.115,-.01],[-.085,.215,-.01],[-.145,.305,.0],.047,BL],['h2',[.05,.115,-.02],[.105,.205,-.02],[.185,.28,-.02],.047,PK],['h2',[.0,.115,-.06],[-.01,.225,-.095],[-.025,.325,-.13],.05,PK],['h2',[-.075,.08,-.03],[-.155,.12,-.05],[-.245,.17,-.065],.04,PK],['h2',[.078,.075,-.03],[.16,.11,-.05],[.25,.135,-.075],.04,YE],
 ['h3',[.035,.08,-.09],[.075,.15,-.165],[.12,.22,-.235],.045,BL],['h3',[-.04,.075,-.09],[-.085,.14,-.165],[-.125,.2,-.245],.045,YE],['h3',[.0,.05,-.1],[.0,.09,-.195],[.01,.13,-.29],.048,CO],['h3',[.05,.02,-.085],[.09,.03,-.16],[.13,.055,-.235],.038,PK],['h3',[-.05,.015,-.085],[-.095,.025,-.16],[-.14,.05,-.23],.038,BL]];
spikes.forEach(([b,a,m,t,w,c],k)=>{const q=[a,m,t].map(v=>[v[0]*1.06,v[1]*s*.97+hc[1],v[2]*s*.95+hc[2]]),L=Math.hypot(...q[2].map((v,i)=>v-q[0][i])),ax=q[2].map((v,i)=>(v-q[0][i])/L),up=Math.abs(ax[1])>.8?[0,0,1]:[0,1,0];
 P.push({n:'spk'+k,raw:S.blade(q,w,w*.62,up,20,10),b,ao:.96,mr:p=>{const t=p.reduce((g,v,i)=>g+(v-q[0][i])*ax[i],0)/L;return t>.6?[.05,.18]:[0,.6]},c:p=>{const t=p.reduce((g,v,i)=>g+(v-q[0][i])*ax[i],0)/L;return t>.58+.05*Math.sin(p[0]*260+p[2]*190+k)?c:mix(HA,'#5a3172',ss(.1,.6,t)*.7)}})});
// glasses: thick square yellow frames
const gx=.037,gy=.003,gz=.108,gf=f=>A(mir(rot(f,[gx,gy,gz],[-5,13,0])));
add('specs',u(gf(sub(box([gx,gy,gz],[.0385,.0335,.0085],.009),box([gx,gy,gz],[.0275,.0225,.03],.007),.002)),A(cap([-.012,gy+.012,gz+.0075],[.012,gy+.012,gz+.0075],.0065)),A(mir(cap([.073,gy+.014,gz-.012],[.089,.008,.0],.0052)))),[[-.13,hc[1]-.06,-.01],[.13,hc[1]+.07,.17]],YE,'head',{h:.0044,mr:[.05,.2],ao:1});
add('stud',A(u(sph([.0935,-.034,-.004],.0075),sph([-.0935,-.034,-.004],.0075))),[[-.13,hc[1]-.07,-.03],[.13,hc[1]-.01,.03]],BL,'head',{h:.004,mr:[.3,.15],ao:1});
// a pencil behind the ear
add('pencil',A(u(cap([-.1,.026,.055],[-.094,.05,-.085],.0062))),[[-.14,hc[1]-.02,-.12],[-.08,hc[1]+.09,.1]],p=>p[2]>hc[2]+.045?HA:p[2]>hc[2]+.03?'#f3d2a0':p[2]<hc[2]-.085?PK:CO,'head',{h:.0042,mr:[0,.4],ao:1});
// ---- shirt: boxy, short square sleeves, turned up
const bodyS=su(.05,off(H.torso,.013),box([0,1.24,-.005],[.165,.11,.085],.06)),d45=p=>((Math.abs(p[0])-j.sh[0])-(p[1]-j.sh[1]))/Math.SQRT2;
const slv=mir(su(.02,cap(j.sh,[j.sh[0]+.13,j.sh[1]-.13,-.02],.079,.083)));
const shirt=sub(su(.04,bodyS,i(slv,p=>d45(p)-.168)),cap([0,1.385,.03],[0,1.6,.05],.068,.11),.008);
add('shirt',disp(i(shirt,p=>1.0-p[1]),p=>.0028*Math.sin(p[1]*60+Math.abs(p[0])*50+p[2]*18)*ss(.16,.24,Math.abs(p[0]))),[[-.42,.98,-.17],[.42,1.46,.18]],p=>splash(p,YE),['spine','chest','neck','uaL','uaR'],{h:.0118,k:30,mr:cl});
add('scuff',mir(sis(.006,off(slv,.009),p=>-off(slv,-.012)(p),p=>Math.abs(d45(p)-.152)-.017)),[[-.42,1.1,-.13],[.42,1.36,.1]],YD,['uaL','uaR'],{h:.0082,mr:cl});
add('collar',disp(rot(tor([0,1.392,.0],.074,.014),[0,1.392,0],[14,0,0]),p=>.0012*Math.sin(Math.atan2(p[0],p[2])*40)),[[-.11,1.34,-.1],[.11,1.45,.11]],YD,['chest','neck'],{h:.0062,mr:cl});
// ---- arms and hands, never quite clean
add('arm',mir(su(.03,H.arm,H.fore)),[[-.6,.92,-.11],[.6,1.38,.1]],p=>Math.hypot(Math.abs(p[0])-.42,p[1]-1.08,p[2]-.05)<.032&&p[0]<0?PK:Math.hypot(p[0]-.45,p[1]-1.05,p[2]-.04)<.028?YE:SK,['uaL','faL','uaR','faR','haL','haR'],{h:.0105,k:40,mr:[0,.55,0,.8]});
add('band',H.onArm(disp(u(cap([0,.015,0],[0,.06,0],.034,.037)),p=>.0018*Math.sin(p[1]*300))),[[-.6,.92,-.07],[.6,1.1,.08]],p=>p[0]>0?PK:BL,['faL','faR'],{h:.0066,mr:cl});
add('fist',H.fist,[[-.72,.77,-.12],[.72,1.06,.14]],p=>{const a=Math.sin(p[0]*70+p[1]*50)*Math.sin(p[2]*70+1);return a>.8?(p[0]>0?BL:PK):SK},['haL','haR'],{h:.0064,mr:[0,.5,0,.6]});
// ---- dungarees
const leg=mir(su(.05,cap([.108,.86,-.004],[.122,.5,.004],.112,.1),cap([.122,.5,.004],[.124,.185,-.016],.1,.104))),fold=p=>.0048*Math.sin(p[1]*52+Math.sin(p[0]*26)*2+p[2]*24)*(ss(.42,.25,p[1])+.45)+.004*Math.sin(Math.atan2(Math.abs(p[0])-.12,p[2])*7+p[1]*10);
const seat=su(.07,off(H.pelvis,.022),off(H.belly,.02),mir(sph([.075,.88,-.05],.105)));
const hips=i(su(.045,seat,i(leg,p=>p[1]-.95)),p=>.17-p[1],p=>p[1]-1.085);
add('dung',disp(hips,fold),[[-.26,.16,-.2],[.26,1.1,.17]],p=>{const e=splash(p,0);if(e)return e;const q=Math.abs(p[0]);if(Math.abs(q-(.215+(.95-p[1])*.012))<.0045&&Math.abs(p[2])<.05)return CD;if(q<.0035&&p[1]>.8)return CD;return mix(CY,'#3fd0ea',ss(.95,.5,p[1])*.35)},['hips','spine','thL','thR','shL','shR'],{h:.0118,k:30,mr:cl});
lr('turn',mir(disp(sub(cyl([.124,.2,-.016],.119,.033,1,.012),cyl([.124,.15,-.016],.092,.05,1,.004)),p=>.003*Math.sin(Math.atan2(Math.abs(p[0])-.124,p[2])*9))),[[-.26,.15,-.15],[.26,.25,.12]],p=>splash(p,'#a5ecf7'),['sh'],{h:.0086,mr:cl});
// bib, pocket, straps, buckles
const front=su(.03,bodyS,off(H.belly,.02)),bib=sis(.006,off(front,.012),p=>-off(front,-.01)(p),p=>.03-p[2],p=>1.03-p[1],p=>p[1]-1.262-Math.abs(p[0])*.02,p=>Math.abs(p[0])-(.118-(p[1]-1.05)*.12+Math.max(0,1.1-p[1])*.9));
add('bib',bib,[[-.2,1.01,.0],[.2,1.29,.2]],p=>{const e=Math.min(1.262-p[1],(.118-(p[1]-1.05)*.12+Math.max(0,1.1-p[1])*.9)-Math.abs(p[0]));if(e<.0145&&e>.0085)return '#c8f4fb';return splash(p,CY)},['spine','chest'],{h:.0066,k:26,mr:cl});
const pz=on(bib,0,1.15);add('pock',sis(.004,off(bib,.0075),rot(box([0,1.15,.12],[.056,.045,.1],.01),[0,1.15,.1],[0,0,0])),[[-.08,1.08,.06],[.08,1.22,.2]],p=>{const e=Math.min(.045-Math.abs(p[1]-1.15),.056-Math.abs(p[0]));return p[1]>1.183?CD:e<.011&&e>.006?'#c8f4fb':splash(p,'#2cc6e4')},['spine','chest'],{h:.0056,mr:cl});
// small brushes in the pocket
for(const[x,a,c,l]of[[-.028,-8,PK,.085],[.002,3,YE,.105],[.032,12,CO,.075]]){const g=[x,1.17,pz+.0],f=rot(u(cap(g,[x,1.17+l,g[2]],.0068,.0056),box([x,1.17+l+.012,g[2]],[.0095,.012,.0058],.003)),g,[2,0,-a]),t=rot(ell([x,1.17+l+.036,g[2]],[.0092,.019,.0068]),g,[2,0,-a]);add('sb',f,[[x-.05,1.15,g[2]-.03],[x+.05,1.34,g[2]+.03]],p=>p[1]>1.17+l-.004?ME:WO,'chest',{h:.0046,mr:[0,.4],ao:1});add('sbt',t,[[x-.05,1.2,g[2]-.03],[x+.05,1.36,g[2]+.03]],c,'chest',{h:.0044,mr:[0,.3],ao:1})}
const stx=p=>Math.abs(Math.abs(p[0])-(p[2]>0?.082+(p[1]-1.25)*.12:.03+(p[1]-1.0)*.2))-.0165;
add('strap',sis(.004,off(front,.013),p=>-off(front,-.012)(p),stx,p=>(p[2]>.03?1.235:1.03)-p[1],p=>p[1]-1.46),[[-.19,1.02,-.18],[.19,1.46,.19]],p=>Math.abs(stx(p)+.0055)<.0018?'#c8f4fb':CD,['spine','chest'],{h:.0072,mr:cl});
add('bkl',mir(sub(sis(.003,off(front,.022),p=>-off(front,.006)(p),box([.083,1.255,.12],[.021,.017,.1],.004)),box([.083,1.259,.12],[.0125,.0065,.2],.002))),[[-.12,1.22,.05],[.12,1.3,.2]],BR,'chest',{h:.0046,mr:[.75,.28],ao:1});
add('btn',mir(cyl([.083,1.232,on(bib,.083,1.232)+.001],.0115,.005,2,.003)),[[-.12,1.2,.07],[.12,1.26,.2]],BR,'chest',{h:.0042,mr:[.75,.28],ao:1});
add('wband',sis(.005,off(hips,.007),p=>-off(hips,-.012)(p),slab([0,1,0],1.047,.0155)),[[-.23,1.02,-.19],[.23,1.075,.19]],CD,['hips','spine'],{h:.0072,mr:cl});
// paint tin on the hip
B.tin=['hips',[.215,.985,-.02]];const tc=[.262,.8,-.03];
add('tin',u(cyl(tc,.063,.065,1,.004),tor([tc[0],tc[1]+.064,tc[2]],.062,.0062),tor([tc[0],tc[1]-.062,tc[2]],.062,.0052)),[[.18,.72,-.11],[.34,.88,.05]],p=>{const a=Math.atan2(p[0]-tc[0],p[2]-tc[2]),y=p[1]-tc[1];if(y>.062)return Math.hypot(p[0]-tc[0],p[2]-tc[2])<.053?BL:ME;if(y>.005+.028*Math.sin(a*3)+.014*Math.sin(a*7+1))return BL;return Math.abs(y+.03)<.018?YE:ME},'tin',{h:.0072,mr:p=>p[1]-tc[1]>0?[.05,.15]:[.6,.35]});
add('hoop',u(rot(sub(tor([tc[0],tc[1]+.062,tc[2]],.066,.0045,0),p=>p[1]-tc[1]-.045+0*1),[tc[0],tc[1]+.062,tc[2]],[0,0,0])),[[.18,.84,-.12],[.34,.96,.06]],ME,'tin',{h:.0042,mr:[.7,.3],ao:1});
add('hook',cap([.205,.985,-.025],[.258,.93,-.03],.0085,.0065),[[.17,.9,-.06],[.3,1.01,.01]],LE,'tin',{h:.005,mr:[0,.5],ao:1});
// ---- square boots
const ax=j.ank[0],boot=mir(su(.03,cap([ax,.17,-.025],[ax,.075,-.03],.063,.062),box([ax+.003,.06,.03],[.056,.048,.105],.04),ell([ax+.004,.062,.115],[.063,.056,.062])));
lr('boot',disp(i(boot,p=>.028-p[1]),p=>p[2]>-.0&&p[2]<.09&&p[1]>.08?.0022*Math.sin(p[2]*140):0),[[-.21,.02,-.12],[.21,.24,.2]],p=>{const q=Math.abs(p[0]);if(p[0]>0&&Math.hypot(p[0]-ax-.03,p[1]-.08,p[2]-.12)<.036)return PK;if(p[0]<0&&Math.hypot(q-ax+.02,p[1]-.09,p[2]-.1)<.034)return BL;return p[2]>.135&&p[1]<.075?YD:YE},['ft'],{h:.0082,mr:[0,.42]});
lr('sole',mir(i(off(box([ax+.004,.019,.032],[.06,.017,.132],.016),.004),p=>-p[1]+.001,p=>.006*Math.sign(Math.sin(p[2]*150))*(p[1]<.012?1:0)-.004)),[[-.21,-.005,-.13],[.21,.045,.2]],HA,['ft'],{h:.0082,mr:[0,.7]});
lr('lace',mir(u(...[0,1,2].map(k=>cap([ax-.026,.112+k*.02,.058-k*.022],[ax+.03,.112+k*.02,.056-k*.022],.0062)))),[[-.19,.09,-.0],[.19,.17,.09]],WH,['ft'],{h:.0056,mr:cl,ao:1});
// ---- the brush, standing along y: butt at -.92, bristle tips at +.9. warm paint on one side, cool on the other
const bx=[.9,1,0];B.brush=['hips',bx];const Y=y=>bx[1]+y,bp=(x,y,z)=>[bx[0]+x,Y(y),bx[2]+z];
const han=su(.03,cap(bp(0,-.86,0),bp(0,-.3,0),.03,.02),cap(bp(0,-.3,0),bp(0,.2,0),.02,.027),ell(bp(0,.27,0),[.045,.12,.032]));
add('han',sub(han,cyl(bp(0,-.84,0),.011,.1,2)),[bp(-.07,-.92,-.05),bp(.07,.42,.05)],p=>{const y=p[1]-bx[1];if(y<-.68)return y>-.71?WH:BL;const g=Math.sin(p[0]*300+Math.sin(y*14)*2+p[2]*140)*.5+.5;if(y>.1&&Math.sin(y*37+p[0]*60)>.8-(y-.1))return y*50%2<1?PK:BL;return mix(WO,'#a8622a',g*.45)},'brush',{h:.0098,mr:[0,.35]});
add('ferr',u(box(bp(0,.4,0),[.112,.07,.047],.026),...[-.048,.048].map(y=>sub(box(bp(0,.4+y,0),[.118,.0075,.053],.0075),box(bp(0,.4+y,0),[.09,.03,.03],.01)))),[bp(-.14,.31,-.07),bp(.14,.49,.07)],ME,'brush',{h:.0078,mr:[.75,.25]});
const br=su(.03,...[-.105,-.055,0,.055,.105].map((x,k)=>cap(bp(x*.9,.46,0),bp(x*1.38,.78+[.0,.05,.08,.045,-.01][k],0),.04,.03))),wet=p=>.62+.035*Math.sin(p[0]*70)+.02*Math.sin(p[0]*131+p[2]*60);
const bri=disp(su(.025,S.sc(br,bp(0,.6,0),[1,1,1.45]),...[-.12,-.04,.05,.13].map((x,k)=>ell(bp(x,.73+(k%2)*.03,.02*(k%2?1:-1)),[.045,.085,.066]))),p=>.003*Math.sin(p[0]*190+Math.sin((p[1])*16))*(p[1]-bx[1]<wet(p)?1:.45));
add('bris',i(bri,p=>Y(.45)-p[1]),[bp(-.23,.44,-.1),bp(.23,.95,.1)],p=>{const y=p[1]-bx[1],x=p[0]-bx[0];return y<wet(p)?mix('#8a5a34','#f4deb0',ss(.44,.56,y)):x+.012*Math.sin(y*60)>0?BL:PK},'brush',{h:.0098,mr:p=>p[1]-bx[1]<wet(p)?[0,.8]:[.05,.12]});
require('./bake')('vee',{bones:B,skin:K,parts:P,decals:H.decals,pts:Object.assign({hc},j)});
