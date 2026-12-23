// Otto Mirage, the Heat Haze: two metres of striped robe with nobody much inside, sleeves without end, blue hair like hot air, one mirrored lens
const S=require('./sdf'),{sis,mir,u,su,sub,i,off,cap,sph,ell,box,tor,cyl,pl,rot,disp}=S;
const o={hipX:.08,hipY:1.16,pel:1.2,kneeY:.62,ankY:.09,hipW:.112,spine:1.33,waist:.092,chest:1.49,chestW:.122,neck:1.76,head:1.87,shX:.165,shY:1.69,ua:.36,fa:.36,b:.78,ab:.62,hs:1.1,hand:1,face:{jaw:.86,nose:1.5}};
const H=require('./human')(o),B=H.bones,K=H.skin,j=H.j,hc=H.hc,s=o.hs,P=[];
const YE='#ffd166',YP='#ffe7ae',NA='#2b3a63',ND='#1b2547',CO='#ff7f57',CD='#c9503c',SK='#a4683f',GO='#f3b646',HB='#6f86f5',HP='#c6dcff',HD='#3b4bb5';
const hx=h=>[16,8,0].map(s=>(parseInt(h.slice(1),16)>>s&255)/255),mix=(a,b,t)=>{a=typeof a==='string'?hx(a):a;b=typeof b==='string'?hx(b):b;t=Math.max(0,Math.min(1,t));return a.map((v,k)=>v+(b[k]-v)*t)},ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},fr=x=>x-Math.floor(x);
const add=(n,f,bx,c,b,x={})=>P.push(Object.assign({n,f,box:bx,c,b},x)),slab=(n,d,w)=>p=>Math.abs(pl(n,d)(p))-w,cl=[0,.78],gold=[.75,.26],on=(f,x,y,z=.4)=>{for(let k=0;k<90;k++){const d=f([x,y,z]);if(d<.0004)break;z-=d*.7}return z};
// the wide stripe and the thin one
const stripe=(v,base=YE)=>{const q=fr(v);return q<.34?NA:q>.44&&q<.52?CO:base};
// a long, long face
const L=[.93,1.2,1],lf=f=>S.sc(f,hc,L),face=su(.014,lf(H.face),H.inHead(S.cap([0,-.125,.055],[0,-.152,.068],.013,.004)));
add('face',su(.012,face,lf(H.ears)),[[-.13,hc[1]-.24,-.14],[.13,hc[1]+.17,.18]],p=>{const y=(p[1]-hc[1])/s/1.2,z=p[2]-hc[2];if((p[0]/s/.022)**2+((y+.0645)/.0115)**2<1&&z>.07)return'#7e3d30';if(p[1]<hc[1]-.15&&z>.03&&Math.abs(p[0])<.022)return HD;const ck=Math.max(0,1-Math.hypot(Math.abs(p[0])-.045,y+.035)/.03);return[.645-ck*.07,.41-ck*.08,.25-ck*.04]},'head',{h:.0056,mr:[0,.5,0,1]});
add('eyes',lf(H.eyes),[[-.08,hc[1]-.05,.03],[.08,hc[1]+.05,.15]],'#f9f3ea','head',{h:.0066,mr:[0,.25],noAO:1});
add('neck',cap([0,1.7,-.02],[0,hc[1]-.08,.0],.05,.044),[[-.09,1.6,-.1],[.09,hc[1]-.02,.09]],SK,['chest','neck','head'],{h:.0095,mr:[0,.55,0,1]});
for(const x of[1,-1])P.push({n:'mous',raw:S.blade([[.006*x,hc[1]-.062,.143],[.035*x,hc[1]-.068,.145],[.066*x,hc[1]-.058,.13],[.084*x,hc[1]-.034,.115]],.0085,.006,[0,1,0],14,8),b:'head',c:HD,ao:1,mr:[0,.5]});
// the visor: one curved mirror from ear to ear, in a gold rim. it can slip up on a bone of its own
B.visor=['head',[0,hc[1]+.012,.0]];const vb=rot(box([0,hc[1]+.014,.05],[.14,.041,.13],.014),[0,hc[1]+.014,.05],[-4,0,0]),vs=su(.03,off(lf(H.skull),.02),lf(H.inHead(ell([0,.005,.03],[.09,.05,.092]))));
add('visor',sis(.006,vs,p=>-off(vs,-.016)(p),vb,p=>.0-p[2]+.0),[[-.14,hc[1]-.05,-.0],[.14,hc[1]+.08,.18]],p=>mix('#ff7a52','#ffe6a0',ss(-.02,.045,p[1]-hc[1])),'visor',{h:.0056,mr:[.9,.05,.13],ao:1});
const vr=off(vs,.005),ed=p=>Math.abs(vb(p)+.003)-.0055;add('vrim',sis(.003,vr,p=>-off(vs,-.012)(p),ed,p=>-p[2]),[[-.15,hc[1]-.06,-.005],[.15,hc[1]+.09,.19]],GO,'visor',{h:.0048,mr:gold,ao:1});
add('varm',mir(u(cap([.105,hc[1]+.014,.01],[.1,hc[1]+.012,-.03],.008,.006),cyl([.108,hc[1]+.014,.006],.016,.008,0,.004))),[[-.14,hc[1]-.02,-.05],[.14,hc[1]+.05,.04]],GO,'visor',{h:.005,mr:gold,ao:1});
// hair: a rippling column of blue, on four bones
const hy=[.075,.2,.33,.46];hy.forEach((y,k)=>{B['q'+(k+1)]=[k?'q'+k:'head',[0,hc[1]+y,-.02]];K['q'+(k+1)]=[[0,hc[1]+y,-.02],[0,hc[1]+y+.1,-.02],.05]});const HQ=['q1','q2','q3','q4'];
add('hbase',disp(su(.03,off(S.sc(H.skull,hc,[.95,1.12,1]),.01),lf(H.inHead(ell([0,.09,-.02],[.075,.06,.085])))),p=>p[1]<hc[1]+.03&&p[2]>-.02+Math.max(0,p[1]-hc[1])*.0?1:-.004*Math.sin(p[0]*95+p[1]*24)),[[-.13,hc[1]-.09,-.16],[.13,hc[1]+.24,.13]],p=>mix(HD,HB,ss(-.05,.17,p[1]-hc[1])),['head','q1'],{h:.0078,mr:[0,.5]});
const lock=(x,z,t,a,ph,w,c)=>{const q=[];for(let k=0;k<=6;k++){const v=k/6;q.push([x*(k?1+.35*Math.sin(v*2.6):.55)+Math.sin(v*7+ph)*a*(.3+v),hc[1]+(k?.075:.035)+t*v,z*(k?1-.3*v:.5)-.02+Math.cos(v*6+ph)*a*.7*(.3+v)])}P.push({n:'lock',raw:S.blade(q,w,w*.55,[0,0,1],26,10),b:HQ,k:30,ao:1,mr:p=>[0,.38,.14*ss(.1,.5,p[1]-hc[1])],c:p=>mix(mix(HD,c,ss(.05,.2,p[1]-hc[1])),HP,ss(.45,1,(p[1]-hc[1]-.075)/t))})};
lock(0,.02,.5,.024,0,.07,HB);lock(.045,.035,.44,.026,1.6,.056,'#5a72ea');lock(-.045,.03,.47,.026,3.4,.058,'#8397ff');lock(.07,-.01,.33,.022,4.4,.048,HB);lock(-.072,-.015,.35,.022,.8,.048,'#5a72ea');lock(.03,-.07,.42,.024,2.7,.056,'#8397ff');lock(-.03,-.075,.37,.024,5.2,.056,HB);lock(0,.075,.27,.018,2.1,.045,'#8397ff');
// ---- the robe: narrow shoulders, no waist to speak of, then a long bell that comes apart into tongues
const shd=mir(su(.05,cap([.03,1.7,-.02],[.165,1.685,-.012],.062,.06),cap([.165,1.685,-.012],[.23,1.62,-.014],.062,.066)));
const bod=su(.06,ell([0,1.56,-.01],[.142,.19,.105]),cap([0,1.42,-.004],[0,1.2,-.002],.118,.128),shd);
add('robe',disp(sub(bod,cap([0,1.755,.05],[0,1.9,.05],.052,.1),.01),p=>.004*Math.sin(Math.atan2(p[0],p[2])*9+p[1]*7)*ss(1.6,1.35,p[1])),[[-.32,1.18,-.17],[.32,1.8,.17]],(p,n)=>{const d=p[0]*.95-(1.69-p[1])*.42;if(p[2]>.02&&p[1]>1.33&&Math.abs(d+.0)<.018)return CO;if(p[2]>.02&&p[1]>1.33&&Math.abs(d)<.026)return ND;return stripe(p[1]/.155+.15)},['hips','spine','chest','neck','uaL','uaR'],{h:.0118,k:28,mr:cl});
// skirt bones
const ky=[1.18,.88,.58,.3];ky.forEach((y,k)=>{B['k'+(k+1)]=[k?'k'+k:'hips',[0,y,0]];K['k'+(k+1)]=[[0,y,0],[0,y-.22,0],.12+k*.05]});
const R=(y,a)=>{const t=(1.24-y)/1.2,f=ss(.1,1,t);return .124+.045*t+.17*t*t+(.012+.032*t)*f*Math.cos(a*9+Math.sin(a*2)*1.2+t*1.3)+.012*f*Math.sin(a*4+1)};
const hem=a=>.055+.075*Math.pow(Math.abs(Math.sin(a*4.5+.35*Math.sin(a*3))),1.5)+.02*Math.sin(a*2+1),sk=p=>{const a=Math.atan2(p[0],p[2]),r=Math.hypot(p[0],p[2]);const d=(r-R(Math.max(.03,Math.min(1.26,p[1])),a))*.72;return Math.max(d,p[1]-1.25,(hem(a)-p[1]+Math.max(0,.25-r)*.5)*.7)};
const rings=(at,U,cl,na=84,o={})=>{const V=[],I=[],C=[];U.forEach((u,r)=>{for(let q=0;q<na;q++){V.push(at(u,q/na*6.28319,r));C.push(cl(u,q/na*6.28319))}});for(let r=0;r<U.length-1;r++)for(let q=0;q<na;q++){const a=r*na+q,b=r*na+(q+1)%na;I.push(a,a+na,b,b,a+na,b+na)}const N=V.map(()=>[0,0,0]);for(let t=0;t<I.length;t+=3){const[a,b,c]=[V[I[t]],V[I[t+1]],V[I[t+2]]],e=b.map((v,k)=>v-a[k]),f=c.map((v,k)=>v-a[k]),g=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];for(let k=0;k<3;k++)for(let q=0;q<3;q++)N[I[t+k]][q]+=g[q]}return{V,I,N:N.map(n=>{const l=Math.hypot(...n)||1;return n.map(v=>v/l)}),C}};
// where the colours change there are two rings, a hair apart
const cuts=(list,n)=>{const U=[];for(let k=0;k<list.length-1;k++){const[a]=list[k],[b]=list[k+1],m=Math.max(1,Math.round((b-a)*n));for(let q=0;q<=m;q++)U.push(a+(b-a)*(q===0?.004:q===m?.996:q/m))}return U},pick=(list,u)=>{let c=list[0][1];for(const[a,k]of list)if(u>=a)c=k;return c};
const STR=[];{let v=0,n=0;while(v<.93){STR.push([v,YE]);STR.push([v+.062,NA]);STR.push([v+.108+n*.003,YE]);STR.push([v+.128+n*.003,CO]);STR.push([v+.14+n*.003,YE]);v+=.152+n*.004;n++}STR.push([.965,CO]);STR.push([1,CO])}
const skL=STR.filter(q=>q[0]<=1).sort((a,b)=>a[0]-b[0]),raw=(n,m,b,x)=>{const C=m.C;let k=0;P.push(Object.assign({n,raw:m,b,c:()=>C[k++]},x))};
const skp=(u,a)=>{const y=1.24-(1.24-hem(a))*u,r=R(1.24-1.19*u,a);return[Math.sin(a)*r,y,Math.cos(a)*r]};
raw('skirt',rings(skp,cuts(skL,46),(u,a)=>{const c=pick(skL,u);return mix(c,CO,c===YE?ss(.55,1,u)*.38:0)}),['k1','k2','k3','k4'],{k:16,mr:cl});
raw('lining',rings((u,a)=>{const v=1-u*.42,p=skp(v,a),q=1-(u?.035+u*.1:.004);return[p[0]*q,p[1]+(u?.004:0),p[2]*q]},[0,.02,.2,.5,1],u=>u<.03?CD:mix('#7a2f4a','#1c1030',u)),['k1','k2','k3','k4'],{k:16,mr:cl});
// sash, knot, tails with bells
const sb=cap([0,1.4,0],[0,1.1,0],.121,.133);add('sash',disp(sis(.008,off(sb,.017),slab([0,1,.1],1.262,.05)),p=>.0035*Math.sin(p[1]*150+Math.sin(p[0]*22)*1.6)),[[-.17,1.18,-.17],[.17,1.34,.17]],p=>Math.abs(p[1]+p[2]*.1-1.262)>.036?CD:CO,['hips','spine','k1'],{h:.0092,mr:[0,.6]});
add('knot',su(.012,ell([-.045,1.262,.142],[.034,.03,.026]),ell([-.075,1.29,.138],[.028,.019,.016]),ell([-.012,1.288,.146],[.028,.019,.016])),[[-.13,1.21,.09],[.05,1.33,.19]],CO,'hips',{h:.0062,mr:[0,.6]});
B.tie=['hips',[-.045,1.25,.15]];for(const[x,l,q]of[[-.066,.42,0],[-.024,.33,1]]){P.push({n:'tie',raw:S.blade([[-.045,1.25,.155],[x,1.25-l*.35,.185],[x-.008,1.25-l*.7,.205],[x,1.25-l,.225]],.026,.007,[0,0,1],16,8),b:'tie',ao:1,mr:cl,c:p=>p[1]<1.25-l*.78?NA:CO});add('bell'+q,su(.004,sph([x,1.24-l,.226],.0165),cyl([x,1.232-l-.008,.226],.0185,.004,1,.002)),[[x-.03,1.2-l,.19],[x+.03,1.28-l,.26]],GO,'tie',{h:.0052,mr:gold,ao:1})}
// a pointed mantle over the shoulders, and a tall collar
const ma=su(.05,off(bod,.024),off(shd,.008)),mh=a=>1.5-.085*Math.pow(Math.abs(Math.cos(a*3.5)),1.3)+.0;
const man=sis(.006,ma,p=>-off(bod,-.012)(p),p=>{const a=Math.atan2(p[0],p[2]);return(mh(a)+Math.max(0,Math.abs(p[0])-.16)*.55-p[1])*.75},p=>-cap([0,1.77,.06],[0,1.95,.05],.06,.14)(p),p=>p[1]-1.78);
add('mantle',man,[[-.34,1.38,-.19],[.34,1.79,.18]],p=>{const a=Math.atan2(p[0],p[2]),h=p[1]-mh(a)-Math.max(0,Math.abs(p[0])-.16)*.55;return h<.018?GO:h<.05?CO:h>.074&&h<.09?GO:NA},['chest','uaL','uaR'],{h:.009,k:26,mr:p=>[0,.7]});
const co=sis(.005,p=>Math.abs(S.sc(cap([0,1.72,-.02],[0,1.95,-.045],.078,.135),[0,1.8,-.03],[1,1,.95])(p))-.0095,p=>p[2]-.0-Math.abs(p[0])*.75,p=>1.71-p[1],p=>p[1]-(1.87+Math.abs(p[0])*.5-Math.max(0,p[2])*1.2));
add('collar',co,[[-.18,1.69,-.2],[.18,2.0,.13]],(p,n)=>{const e=1.87+Math.abs(p[0])*.5-Math.max(0,p[2])*1.2-p[1];return e<.014?GO:(n[2]*-p[2]+n[0]*-p[0])>0?CO:NA},'chest',{h:.0082,mr:cl});
// sun medallion with a mirror in the middle
const mz=on(ma,0,1.545)+.006,ray=[];for(let k=0;k<8;k++){const a=k/8*6.283;ray.push(cap([Math.sin(a)*.03,1.545+Math.cos(a)*.03,mz],[Math.sin(a)*.05,1.545+Math.cos(a)*.05,mz],.0085,.0025))}
add('sun',u(cyl([0,1.545,mz],.033,.008,2,.004),...ray),[[-.07,1.47,mz-.03],[.07,1.62,mz+.03]],GO,'chest',{h:.0048,mr:gold,ao:1});add('sunm',ell([0,1.545,mz+.006],[.0225,.0225,.008]),[[-.04,1.5,mz-.02],[.04,1.59,mz+.03]],'#cfe4ff','chest',{h:.0046,mr:[1,.05],ao:1});
add('chain',mir(disp(cap([.03,1.56,mz],[.085,1.705,on(ma,.085,1.7)],.005),p=>.002*Math.sin(p[1]*260))),[[-.12,1.53,0],[.12,1.74,.2]],GO,'chest',{h:.005,mr:gold,ao:1});
// ---- sleeves as far as the wrist (the rest of them is made of cloth that moves, in cast/otto.js)
const el=j.el,wr=j.wr;for(const[q,m]of[['L',1],['R',-1]]){const A=[.205,1.665,-.013],lerp3=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t),SL=[];for(let k=0;k<5;k++){SL.push([k*.2,YE],[k*.2+.07,NA],[k*.2+.13,YE],[k*.2+.155,CO],[k*.2+.17,YE])}SL.push([1,YE]);
 const cv=u=>{const e=.5,w=.09,t=u<e-w?[lerp3(A,el,u/e)]:u>e+w?[lerp3(el,wr,(u-e)/(1-e))]:null;if(t)return t[0];const v=(u-e+w)/(2*w),a=lerp3(A,el,(e-w)/e),c=lerp3(el,wr,w/(1-e));return lerp3(lerp3(a,el,v),lerp3(el,c,v),v)};
 const sq=Math.SQRT1_2;raw('slv'+q,rings((u,a)=>{const c=cv(u),r=(.07-.018*Math.sin(u*3.14)+.012*u)*(1+.05*Math.sin(a*5+u*9)+.035*Math.sin(u*44+Math.sin(a*2)*2)),x=Math.sin(a)*r,z=Math.cos(a)*r;return[(c[0]+x*sq)*m,c[1]+x*sq,c[2]+z*m]},cuts(SL,30),(u,a)=>pick(SL,u),24),['ua'+q,'fa'+q],{k:36,mr:cl})}
require('./bake')('otto',{bones:B,skin:K,parts:P,decals:H.decals.map(d=>Object.assign({},d,d.n==='mouth'?{f:face,c:[0,hc[1]-.066*s*1.2,hc[2]+.18],s:[.07*s,.046*s]}:{f:u(face,lf(H.eyes)),c:[d.c[0]*.93,hc[1]+.0115*s,d.c[2]],s:[d.s[0]*.95,d.s[1]*1.1]})),pts:Object.assign({hc},j)});
