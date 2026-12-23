const S=require('./sdf'),{sis,mir,u,su,sub,i,off,cap,sph,ell,box,tor,cyl,pl,rot,disp,sc}=S;
// Juno Spark: a neon sign that got down off its wall. Smoked glass for a body, bent tubes for a drawing of herself on top of it
const o={hipX:.084,hipY:.96,pel:.99,kneeY:.525,ankY:.1,hipW:.112,spine:1.07,waist:.064,chest:1.2,chestW:.112,neck:1.42,head:1.5,shX:.143,shY:1.372,ua:.268,fa:.252,b:.78,ab:.64,hs:1,hand:1.02,face:{}};
const H=require('./human')(o),B=H.bones,K=H.skin,j=H.j;
const PK='#ff35c0',CY='#35f3ff',YE='#ffe23a',BL='#4a9cff',DK='#1a0f3a',DM='#2b1a5e',GO='#e9b44a',SI='#a79cc8';
const hex=h=>[16,8,0].map(q=>(parseInt(h.slice(1),16)>>q&255)/255),mx=(a,b,t)=>{t=Math.max(0,Math.min(1,t));return a.map((v,k)=>v+(b[k]-v)*t)};
const P=[],add=(n,f,bx,c,b,x={})=>P.push(Object.assign({n,f,box:bx,c,b},x));
const V=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t),sb=(a,b)=>a.map((v,k)=>v-b[k]),ad=(a,b)=>a.map((v,k)=>v+b[k]),ml=(a,s)=>a.map(v=>v*s),ln=a=>Math.hypot(...a),nm=a=>{const l=ln(a)||1;return a.map(v=>v/l)},dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
// ---- bent glass: a line with rounded corners, swept into a tube
const bend=(pts,rad,closed,st=.012)=>{const n=pts.length,out=[];const seg=(a,b)=>{const l=ln(sb(b,a)),k=Math.max(1,Math.round(l/st));for(let q=0;q<k;q++)out.push(V(a,b,q/k))};const cor=[];for(let q=0;q<n;q++){const p=pts[q];if(!closed&&(q===0||q===n-1)){cor.push([p,p,p]);continue}const a=pts[(q+n-1)%n],b=pts[(q+1)%n],la=ln(sb(a,p)),lb=ln(sb(b,p)),r=Math.min(rad,la*.45,lb*.45);cor.push([V(p,a,r/la),p,V(p,b,r/lb)])}
 for(let q=0;q<n;q++){const[a,p,b]=cor[q];if(a!==p){const l=ln(sb(a,p))+ln(sb(b,p)),k=Math.max(3,Math.round(l/st*1.3));for(let w=0;w<k;w++){const t=w/k;out.push(V(V(a,p,t),V(p,b,t),t))}}if(q<n-1||closed)seg(b,cor[(q+1)%n][0])}if(!closed)out.push(pts[n-1]);return out};
const sweep=(L,r,closed,m=8)=>{const n=L.length,T=L.map((_,q)=>nm(sb(L[closed?(q+1)%n:Math.min(n-1,q+1)],L[closed?(q+n-1)%n:Math.max(0,q-1)])));let N0=nm(cr(T[0],Math.abs(T[0][1])<.9?[0,1,0]:[1,0,0]));const Fr=[];for(let q=0;q<n;q++){N0=nm(sb(N0,ml(T[q],dt(N0,T[q]))));Fr.push(N0)}
 if(closed){const a=Fr[n-1],b=Fr[0],e=nm(sb(a,ml(T[0],dt(a,T[0])))),an=Math.atan2(dt(cr(e,b),T[0]),dt(e,b));for(let q=0;q<n;q++){const g=an*q/n,c=cr(T[q],Fr[q]);Fr[q]=ad(ml(Fr[q],Math.cos(g)),ml(c,Math.sin(g)))}}
 const Vv=[],Nn=[],I=[];for(let q=0;q<n;q++){const b=cr(T[q],Fr[q]);for(let k=0;k<m;k++){const g=k/m*6.28318,d=ad(ml(Fr[q],Math.cos(g)),ml(b,Math.sin(g)));Nn.push(d);Vv.push(ad(L[q],ml(d,r)))}}const R=closed?n:n-1;for(let q=0;q<R;q++)for(let k=0;k<m;k++){const a=q*m+k,b=q*m+(k+1)%m,c=((q+1)%n)*m+k,d=((q+1)%n)*m+(k+1)%m;I.push(a,b,c,b,d,c)}
 if(!closed)for(const[q,s]of[[0,-1],[n-1,1]]){const e=Vv.length;Vv.push(ad(L[q],ml(T[q],s*r)));Nn.push(ml(T[q],s));for(let k=0;k<m;k++)s<0?I.push(e,q*m+(k+1)%m,q*m+k):I.push(e,q*m+k,q*m+(k+1)%m)}return{V:Vv,I,N:Nn}};
const glows=[];let tn=0;const M3=p=>[-p[0],p[1],p[2]];
// a lit tube, with end caps and the odd clip holding it to the glass
const tube=(pts,c,b,x={})=>{if(b.length===1)b=b[0];const r=(x.r||.0085)*1.2,L=bend(pts,x.rad||.03,x.closed,x.st);glows.push({L,c:hex(c)});P.push({n:'tube'+tn++,raw:sweep(L,r,x.closed,x.m||8),b,c,mr:[0,.35,1],ao:1,k:x.k||34});
 if(!x.closed&&!x.bare)for(const[a,q]of[[L[0],L[1]],[L[L.length-1],L[L.length-2]]]){const d=nm(sb(a,q));P.push({n:'end',raw:sweep([ad(a,ml(d,-.012)),ad(a,ml(d,.012))],r*1.55,false,8),b,c:GO,mr:[.8,.3],ao:1,k:x.k||34})}
 for(const t of x.clips||[]){const q=Math.max(1,Math.min(L.length-2,Math.round(t*L.length))),d=nm(sb(L[q+1],L[q-1]));P.push({n:'clip',raw:sweep([ad(L[q],ml(d,-.0065)),ad(L[q],ml(d,.0065))],r*1.6,false,8),b,c:SI,mr:[.8,.35],ao:1,k:x.k||34})}};
const both=(pts,c,b,x)=>{tube(pts,c,b.map(n=>n+'L'),x);tube(pts.map(M3),c,b.map(n=>n+'R'),x)};
// ---- the drawing. Legs: up the outside, over the front of the hip, down the inside
const {hip,knee,ank,sh,el,wr}=j;
const LR=[[.0,.066],[.25,.068],[.55,.058],[.85,.044],[1,.043]],SR=[[.0,.043],[.28,.05],[.6,.036],[.8,.031]];const rr=(T,t)=>{let q=0;while(q<T.length-2&&t>T[q+1][0])q++;const[a,b]=[T[q],T[q+1]];return a[1]+(b[1]-a[1])*Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0])))};
const legSide=s=>{const o=[];for(const t of[.08,.3,.55,.8])o.push(ad(V(hip,knee,t),[s*(rr(LR,t)+.007),0,.012]));o.push(ad(knee,[s*.05,0,.012]));for(const t of[.25,.5,.62])o.push(ad(V(knee,ank,t),[s*(rr(SR,t)+.007),0,.0]));return o};
const lo=legSide(1),li=legSide(-1);
both([...lo.slice().reverse(),ad(hip,[.02,.0,.075]),...li],CY,['th','sh'],{rad:.05,clips:[.2,.8]});
const legF=su(.04,H.pelvis,H.legs),PJ=(f,x,y,s,l)=>{let z=.35*s;for(let k=0;k<80;k++){const d=f([x,y,z]);if(d<.0006)break;z-=s*d*.8}return[x,y,z+l*s]};
both([[-.036,.055],[-.018,.02],[0,-.018],[.018,.02],[.036,.055]].map(a=>PJ(legF,knee[0]+a[0],knee[1]+a[1],1,.009)),YE,['th','sh'],{r:.0074,rad:.012});
// boots: a cuff cut in a zigzag, and a line of light under the sole
const cuffZ=[];for(let k=0;k<10;k++){const a=k/10*6.2832,up=k%2,c=V(knee,ank,up?.6:.78),r=up?.052:.044;cuffZ.push([c[0]+Math.sin(a)*r,c[1],c[2]+Math.cos(a)*r])}
both(cuffZ,PK,['sh'],{closed:1,r:.007,rad:.012});
const ax=ank[0],so=[];for(const[x,z]of[[.0,-.092],[.04,-.075],[.045,-.02],[.05,.06],[.052,.12],[.034,.172],[.004,.19],[-.03,.17],[-.042,.12],[-.04,.05],[-.037,-.02],[-.036,-.075]])so.push([ax+x*1.12,.026,z]);
both(so,PK,['ft'],{closed:1,r:.0085,rad:.04});
both([[ax+.042,.088,.03],[ax+.026,.112,.04],[ax,.121,.044],[ax-.026,.112,.04],[ax-.04,.088,.03]],BL,['ft'],{r:.006,rad:.03,bare:1});both([[ax+.046,.075,.082],[ax+.028,.1,.09],[ax+.002,.11,.094],[ax-.026,.1,.09],[ax-.042,.075,.082]],BL,['ft'],{r:.006,rad:.03,bare:1});
// arms: out along the top, back along the underside
const q2=Math.SQRT1_2,an=[q2,q2,0],AR=[[0,.056],[.3,.05],[.7,.037],[1,.033]],FR=[[0,.033],[.35,.035],[.8,.024]];
const aT=[],aB=[];for(const t of[.12,.4,.75])aT.push(ad(V(sh,el,t),ad(ml(an,rr(AR,t)+.006),[0,0,.008])));aT.push(ad(el,ad(ml(an,.04),[0,0,.0])));for(const t of[.35,.7])aT.push(ad(V(el,wr,t),ad(ml(an,rr(FR,t)+.007),[0,0,.0])));for(const t of[.42,.75])aB.push(ad(V(sh,el,t),ad(ml(an,-rr(AR,t)-.006),[0,0,.008])));aB.push(ad(el,ml(an,-.04)));for(const t of[.35,.7])aB.push(ad(V(el,wr,t),ml(an,-rr(FR,t)-.007)));
both([...aB,ad(V(el,wr,.8),[0,0,.037]),...aT.slice().reverse()],PK,['ua','fa'],{rad:.03,k:38,clips:[.12,.72]});
// a coil round the shoulder and a ring at the wrist
const rnd=(c,ax2,r,n,dy=0,t=1)=>{const e1=nm(cr(ax2,[0,0,1])),e2=cr(ax2,e1),L=[];for(let k=0;k<n;k++){const a=k/n*6.2832*t;L.push(ad(ad(c,ml(ax2,dy*k/n)),ad(ml(e1,Math.cos(a)*r),ml(e2,Math.sin(a)*r))))}return L};
const ad1=[q2,-q2,0];both(rnd(V(el,wr,.86),ad1,.041,14),YE,['fa'],{closed:1,rad:.02,r:.0075});
both(rnd(V(sh,el,-.02),ad1,.071,30,.055,2.4),YE,['ua'],{rad:.03,r:.0068});
// ---- body of smoked glass
const legs=su(.04,H.pelvis,H.legs),torso=su(.045,H.torso,H.pelvis),arms=mir(su(.03,H.arm,H.fore));
const proj=(f,x,y,s,l=.007)=>{let z=.35*s;for(let k=0;k<80;k++){const d=f([x,y,z]);if(d<.0006)break;z-=s*d*.8}return[x,y,z+l*s]};
const line=(f,xy,s,l)=>{const o=[];for(let q=0;q<xy.length;q++){const a=xy[q],b=xy[(q+1)%xy.length];for(let t=0;t<4;t++)o.push(proj(f,a[0]+(b[0]-a[0])*t/4,a[1]+(b[1]-a[1])*t/4,s,l))}return o};
const tb=['hips','spine','chest','neck'];
for(const s of[1,-1])tube(line(torso,[[.0,1.375],[.06,1.405],[.112,1.375],[.098,1.27],[.052,1.12],[0,1.095],[-.052,1.12],[-.098,1.27],[-.112,1.375],[-.06,1.405]],s,.009),PK,tb,{closed:1,rad:.03,clips:[.3,.7]});
for(const s of[1,-1]){const L=[[.028,1.35],[-.026,1.262],[.022,1.255],[-.012,1.15]];const o=[];L.forEach((a,q)=>{if(q<3){const b=L[q+1];for(let t=0;t<(q===1?2:4);t++)o.push(proj(torso,a[0]+(b[0]-a[0])*t/(q===1?2:4),a[1]+(b[1]-a[1])*t/(q===1?2:4),s,.012))}else o.push(proj(torso,...a,s,.012))});tube(o,YE,tb,{rad:.008,r:.0105,st:.009})}
tube(rnd([0,1.455,-.012],[0,1,0],.053,16),CY,['neck'],{closed:1,rad:.02,r:.0075});
// ---- a skirt like the shade of a lamp, its hem in lightning
const sk=['hips','thL','thR'],SN=11,el2=(a,r,y)=>[Math.sin(a)*r,y,Math.cos(a)*r*.9-.006];const hem=[],top=[];for(let k=0;k<SN*2;k++){const a=k/(SN*2)*6.2832;hem.push(k%2?el2(a,.218,.835+.012*Math.sin(a*2)):el2(a,.176,.905))}
tube(hem,CY,sk,{closed:1,rad:.012,r:.009});tube(Array.from({length:18},(_,k)=>el2(k/18*6.2832,.12,1.0)),PK,['hips'],{closed:1,rad:.03,r:.0085});
{const VV=[],II=[],NN=[],n=SN*2*4,R=5;for(const f of[0,1])for(let q=0;q<=R;q++)for(let k=0;k<n;k++){const a=k/n*6.2832,w=k/4,e=w%2,t=e<1?e:2-e,t2=q/R,y0=1.0,yb=.905+(.835-.905)*t,rb=.176+(.218-.176)*t,g=t2*t2*.45+t2*.55,r=.114+(rb-.117)*g-f*.006,y=y0+(yb-y0)*t2;VV.push(el2(a,r,y));const nn=nm([Math.sin(a),.75,Math.cos(a)]);NN.push(f?ml(nn,-1):nn)}const id=(f,q,k)=>f*(R+1)*n+q*n+(k%n);for(let q=0;q<R;q++)for(let k=0;k<n;k++){const a=id(0,q,k),b=id(0,q,k+1),c=id(0,q+1,k),d=id(0,q+1,k+1);II.push(a,c,b,b,c,d);const a1=id(1,q,k),b1=id(1,q,k+1),c1=id(1,q+1,k),d1=id(1,q+1,k+1);II.push(a1,b1,c1,b1,d1,c1)}for(let k=0;k<n;k++){const a=id(0,R,k),b=id(0,R,k+1),c=id(1,R,k),d=id(1,R,k+1);II.push(a,c,b,b,c,d)}P.push({n:'skirt',raw:{V:VV,I:II,N:NN},b:sk,mr:p=>[.2,.16,spill(p,.05)[1]],c:p=>spill(p,.05)[0],ao:.9,k:26})}
// ---- head: a round sign with a face of light, and a crown that is one long zigzag
const hc=[0,1.65,.012];const head=su(.035,ell(hc,[.115,.128,.118]),ell(ad(hc,[0,-.062,.026]),[.07,.07,.076]));
const face=S.si(.018,head,p=>p[2]-(hc[2]+.102-((p[0]/.12)**2+((p[1]-hc[1])/.14)**2)*.026));
const fr=[];for(let k=0;k<20;k++){const a=k/20*6.2832;fr.push(proj(face,Math.sin(a)*(.086-.008*Math.cos(a+3.14)),hc[1]-.012+Math.cos(a)*.105,1,.006))}
tube(fr,PK,['head'],{closed:1,rad:.03,r:.0078,clips:[.25,.75]});
B.crw=['head',[0,hc[1]+.06,-.01]];const CN=9,cz=[],spikes=[];const hts=[.15,.2,.135,.17,.12,.12,.165,.145,.235];
for(let k=0;k<CN;k++){const a=(k+.12)/CN*6.2832,a2=(k+.62)/CN*6.2832,h=hts[k];const w=(a,r,y)=>[Math.sin(a)*r,hc[1]+y,hc[2]-.012+Math.cos(a)*r*1.02];const lean=.05;const tip=ad(w(a,.124+h*.45,.07+h),[0,0,-lean*(h/.2)]),v0=w(a2,.122,.064);cz.push(tip,v0);spikes.push([w(a-.31,.121,.056),w(a+.31,.121,.056),tip,w(a,.1,.05)])}
tube(cz,CY,['crw'],{closed:1,rad:.012,r:.0098,st:.011});
{const VV=[],II=[],NN=[];for(const[a,b,t,c]of spikes){const T=V(t,V(a,b,.5),.07);for(const[x,y,z]of[[a,b,T],[b,c,T],[c,a,T]]){let g=nm(cr(sb(y,x),sb(z,x)));const e=VV.length;const cen=V(V(a,b,.5),c,.5);const fl=dt(g,sb(V(x,y,.5),cen))<0;if(fl)g=ml(g,-1);const R=6;for(let q=0;q<=R;q++)for(let w=0;w<=R-q;w++){VV.push(ad(ad(ml(x,1-(q+w)/R),ml(y,w/R)),ml(z,q/R)));NN.push(g)}const id=(q,w)=>{let s=0;for(let k=0;k<q;k++)s+=R-k+1;return e+s+w};for(let q=0;q<R;q++)for(let w=0;w<R-q;w++){const A=id(q,w),Bb=id(q,w+1),C=id(q+1,w);fl?II.push(A,C,Bb):II.push(A,Bb,C);if(w<R-q-1){const D=id(q+1,w+1);fl?II.push(Bb,C,D):II.push(Bb,D,C)}}}}P.push({n:'spikes',raw:{V:VV,I:II,N:NN},b:'crw',ao:.95,mr:p=>[.2,.14,spill(p,.05)[1]],c:p=>spill(p,.05)[0]})}
// ---- a tail of hair: the outline of a flame, hanging off the back of her head
{const pr=[[.075,-.105],[.115,-.2],[.05,-.31],[-.085,-.365],[-.24,-.36],[-.37,-.42]].map(([y,z])=>[0,hc[1]+y,hc[2]+z]);const wd=[.012,.05,.062,.058,.04,.004],up=[],dn=[];pr.forEach((c,q)=>{const d=nm(sb(pr[Math.min(5,q+1)],pr[Math.max(0,q-1)])),n=[0,-d[2],d[1]];up.push(ad(c,ml(n,-wd[q])));dn.push(ad(c,ml(n,wd[q])))});
 const names=['pt1','pt2','pt3'];B.pt1=['head',pr[0]];B.pt2=['pt1',pr[2]];B.pt3=['pt2',pr[3]];K.pt1=[pr[0],pr[2],.05];K.pt2=[pr[2],pr[3],.05];K.pt3=[pr[3],pr[5],.05];
 tube([...up,...dn.slice().reverse()],PK,names,{closed:1,rad:.07,r:.0095,k:30});tube([pr[1],pr[2],pr[3],V(pr[3],pr[4],.7)],CY,names,{rad:.08,r:.007,k:30});P.push({n:'tail',raw:S.blade(pr,.075,.014,[1,0,0],26,10),b:names,ao:.95,k:30,mr:p=>[.2,.14,spill(p,.05)[1]],c:p=>spill(p,.05)[0]});
 P.push({n:'clasp',raw:sweep([[0,hc[1]+.068,hc[2]-.092],[0,hc[1]+.082,hc[2]-.125]],.021,false,12),b:'head',c:GO,mr:[.8,.3],ao:1})}
// light spilled on the glass from the nearest tube: [colour, how much it glows]
const segs=[];const spill=(p,R=.05)=>{if(!segs.length)for(const g of glows)for(let q=0;q<g.L.length;q+=2)segs.push([g.L[q],g.c]);let d=9,c=null;for(const[a,k]of segs){const e=Math.abs(a[0]-p[0])+Math.abs(a[1]-p[1]);if(e>R*2)continue;const l=ln(sb(a,p));if(l<d){d=l;c=k}}const f=c?Math.max(0,1-d/R):0,b=mx(hex(DK),hex(DM),.3+.5*Math.sin(p[1]*9)**2);return[c?mx(b,c,f*f*.62):b,.24*f*f]};
const glass=(R=.05)=>({c:p=>spill(p,R)[0],mr:p=>[.22,.15,spill(p,R)[1]]});const gA=glass();
const seam=p=>{const x=Math.abs(p[0]);return -.0-.0022*Math.max(0,1-Math.abs(x-.06-(p[1]-1.1)*.1)/.004)*(p[2]>0?0:1)};
add('body',sub(su(.03,off(torso,0),mir(cap([.11,1.375,-.012],sh,.05,.052))),cap([0,1.6,0],[0,1.7,0],.01),.001),[[-.23,.86,-.15],[.23,1.45,.16]],gA.c,tb.concat('uaL','uaR'),{h:.0092,k:32,mr:gA.mr});
add('legs',i(su(.045,H.pelvis,H.legs),p=>.13-p[1],p=>p[1]-.99),[[-.21,.11,-.16],[.21,1.0,.13]],gA.c,['hips','thL','thR','shL','shR'],{h:.0105,k:36,mr:gA.mr});
add('arms',arms,[[-.55,.98,-.1],[.55,1.46,.09]],gA.c,['uaL','faL','uaR','faR','haL','haR'],{h:.0088,k:40,mr:gA.mr});
add('neck',cap([0,1.38,-.015],[0,1.56,-.0],.041,.038),[[-.07,1.33,-.08],[.07,1.6,.06]],gA.c,['chest','neck','head'],{h:.009,mr:gA.mr});
add('head',face,[[-.14,1.49,-.13],[.14,1.81,.15]],p=>{const y=(p[1]-hc[1]+.012)/.1,x=p[0]/.08;return p[2]>.05&&x*x+y*y<1?[.055,.03,.13]:spill(p,.045)[0]},'head',{h:.0056,mr:p=>[.15,.1,p[2]>.05&&(p[0]/.08)**2+((p[1]-hc[1]+.012)/.1)**2<1?0:spill(p,.045)[1]]});
add('ears',mir(u(cyl([.117,1.64,.0],.031,.012,0,.004),cyl([.132,1.64,0],.02,.01,0,.003))),[[-.16,1.59,-.05],[.16,1.69,.05]],GO,'head',{h:.0055,mr:[.8,.28]});
add('stud',mir(cyl([.143,1.64,0],.011,.006,0,.003)),[[-.17,1.61,-.03],[.17,1.67,.03]],YE,'head',{h:.0045,mr:[0,.4,1],ao:1});
add('hands',H.fist,[[-.66,.86,-.1],[.66,1.08,.12]],p=>{const d=(Math.abs(p[0])-wr[0]-(p[1]-wr[1]))*q2;return mx(hex('#6a3a12'),hex(YE),d/.05)},['haL','haR'],{h:.0056,mr:p=>[0,.4,.27*Math.min(1,Math.max(0,(Math.abs(p[0])-wr[0]-(p[1]-wr[1]))*q2/.05))]});
// boots with a platform
const boot=mir(su(.03,cap(V(knee,ank,.7),ad(ank,[0,0,.0]),.041,.041),cap([ax,.085,-.04],[ax+.003,.078,.06],.044,.042),ell([ax+.004,.07,.115],[.046,.034,.062])));
add('boots',i(boot,p=>.045-p[1]),[[-.2,.04,-.12],[.2,.32,.2]],gA.c,['shL','shR','ftL','ftR'],{h:.0082,k:40,mr:gA.mr});
const plat=mir(p=>{const q=[Math.abs(p[0])-ax,p[2]-.05],z=q[1],w=z>.02?.05-(z-.02)*.05:.042;const f=cap([ax,0,-.05],[ax+.004,0,.13],.046,.052)([Math.abs(p[0]),0,p[2]]);return S.si(.006,()=>f,()=>Math.abs(p[1]-.027)-.0255)()});
add('plat',plat,[[-.18,-.005,-.12],[.18,.06,.2]],DM,['ftL','ftR'],{h:.0085,mr:[.3,.25]});
// the transformer on her back: vents, bolts, a glowing gauge, and the socket her cable comes out of
add('pack',su(.006,box([0,1.115,-.108],[.052,.05,.03],.01),box([0,1.165,-.1],[.03,.012,.02],.006)),[[-.08,1.04,-.16],[.08,1.2,-.05]],DM,['spine'],{h:.0068,mr:[.55,.35]});
add('vents',u(...[0,1,2].map(k=>box([0,1.137-k*.017,-.139],[.034,.0042,.004],.002)),...[1,-1].flatMap(x=>[1,-1].map(y=>sph([x*.044,1.115+y*.041,-.138],.0052)))),[[-.06,1.06,-.155],[.06,1.17,-.12]],GO,['spine'],{h:.0046,mr:[.8,.3]});
add('sock',cyl([0,1.078,-.142],.02,.012,2,.004),[[-.03,1.05,-.17],[.03,1.11,-.12]],GO,['spine'],{h:.005,mr:[.8,.3]});
for(const p of P)if(Array.isArray(p.b)&&p.b.length===1)p.b=p.b[0];
P.sort((a,b)=>(a.raw?0:1)-(b.raw?0:1));
const dec=[['eyeL',1],['eyeR',-1]].map(([n,x])=>({n,b:'head',f:face,c:[x*.036,hc[1]+.014,.3],s:[.072,.078],nx:12,ny:12})).concat([{n:'mouth',b:'head',f:face,c:[0,hc[1]-.054,.3],s:[.112,.062],nx:14,ny:10}]);
require('./bake')('juno',{bones:B,skin:K,parts:P,decals:dec,pts:Object.assign({hc,sock:[0,1.078,-.155]},j)});
