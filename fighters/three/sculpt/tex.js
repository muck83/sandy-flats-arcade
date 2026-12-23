/* Tex Anvil: a broad smith in a leather apron, with a flip-up welding mask, iron toecaps, and an anvil on a chain.
   The anvil, its white-hot twin, the hammer and every link of the chain are bones of their own, placed in the world by cast/tex.js. */
const S=require('./sdf'),{sis,mir,u,su,sub,i,off,cap,sph,ell,box,tor,cyl,pl,rot,disp,sc}=S;
const o={hipX:.118,hipY:.93,pel:.975,kneeY:.5,ankY:.1,hipW:.172,spine:1.1,waist:.17,chest:1.27,chestW:.212,neck:1.515,head:1.575,shX:.262,shY:1.465,ua:.275,fa:.255,b:1.36,ab:1.5,hs:1.14,hand:1.6,face:{jaw:1.3,nose:1.35}};
const H=require('./human')(o),B=H.bones,K=H.skin,j=H.j,A=H.inHead,hc=H.hc,s=o.hs,hy=hc[1];
const LE='#a8673f',LD='#6f3f27',LK='#4a2a20',SH='#86c6f4',SD='#4f86bd',TR='#3d4a6e',TD='#28304c',SK='#bf7d54',YE='#ffc62e',YD='#c98a16',IR='#8d99b3',ID='#4c566e',IL='#d5def0',BR='#e8b04a',BK='#1a141f',CR='#f0dcb4';
const iron=[.85,.36],brass=[.85,.28],hide=[0,.56],cloth=[0,.85];
const P=[],add=(n,f,b,c,bn,x={})=>P.push(Object.assign({n,f,box:b,c,b:bn},x)),slab=(n,d,w)=>p=>Math.abs(pl(n,d)(p))-w;
/* ---------- turned parts: a profile [along, radius] spun round an axis, made directly so that edges and stripes stay crisp ---------- */
const nz=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const orient=m=>{for(let q=0;q<m.I.length;q+=3){const[a,b,c]=[m.I[q],m.I[q+1],m.I[q+2]],g=cr(m.V[b].map((x,k)=>x-m.V[a][k]),m.V[c].map((x,k)=>x-m.V[a][k])),n=m.N[a];if(g[0]*(n[0]+m.N[b][0])+g[1]*(n[1]+m.N[b][1])+g[2]*(n[2]+m.N[b][2])<0){m.I[q+1]=c;m.I[q+2]=b}}return m};
const lathe=(o,ax,pr,seg=28,a0=0,a1=6.28319)=>{const a=nz(ax),u0=nz(cr(a,Math.abs(a[1])>.7?[0,0,1]:[0,1,0])),v0=cr(a,u0),V=[],N=[],I=[],sn=[];for(let q=0;q<pr.length-1;q++)sn.push(nz([-(pr[q+1][1]-pr[q][1]),pr[q+1][0]-pr[q][0]]));
 const row=(t,r,n)=>{for(let q=0;q<=seg;q++){const g=a0+(a1-a0)*q/seg,c=Math.cos(g),s=Math.sin(g);V.push(o.map((x,k)=>x+a[k]*t+(u0[k]*c+v0[k]*s)*r));N.push(nz(a.map((x,k)=>x*n[0]+(u0[k]*c+v0[k]*s)*n[1])))}return V.length-seg-1};
 let last=row(pr[0][0],pr[0][1],sn[0]);for(let q=0;q<sn.length;q++){const e=sn[q],f=sn[q+1],dot=f?e[0]*f[0]+e[1]*f[1]:1,n=f&&dot>.35?nz([e[0]+f[0],e[1]+f[1]]):e,r=row(pr[q+1][0],pr[q+1][1],n);for(let g=0;g<seg;g++)I.push(last+g,last+g+1,r+g,last+g+1,r+g+1,r+g);last=f&&dot<=.35?row(pr[q+1][0],pr[q+1][1],f):r}
 return orient({V,I,N})};
const join=(...m)=>{const V=[],N=[],I=[];for(const g of m){const b=V.length;V.push(...g.V);N.push(...g.N);for(const q of g.I)I.push(b+q)}return{V,N,I}};
const flip=m=>orient({V:m.V.map(p=>[-p[0],p[1],p[2]]),N:m.N.map(p=>[-p[0],p[1],p[2]]),I:m.I.slice()}),both=m=>join(m,flip(m));
const raw=(n,m,c,b,x={})=>P.push(Object.assign({n,raw:m,c,b},x));
const disc=(l,r,b=.006)=>[[0,0],[0,r-b],[b,r],[l-b,r],[l,r-b],[l,0]];// a bevelled plug, length l
const dome=(r,h=r)=>[[0,r],[h*.45,r*.86],[h*.82,r*.5],[h,0]];
const bolt=(q,n,r=.0125)=>lathe(q,n,dome(r,r*.8),8);
/* ---------- the head ---------- */
const no=p=>Math.sin(p[0]*61+Math.sin(p[1]*47)*1.3)*Math.sin(p[1]*73+p[2]*31)*Math.sin(p[2]*57);
add('face',su(.012,H.face,H.ears),[[-.14,hy-.18,-.15],[.14,hy+.17,.18]],p=>{const y=(p[1]-hy)/s,x=Math.abs(p[0]/s),z=(p[2]-hc[2])/s;if((x/.021)**2+((y+.0645)/.0115)**2<1&&z>.08)return'#7c3f33';
  // stubble along the jaw and lip, a smudge of soot
  const jaw=Math.min(1,Math.max(0,(-.036-y-Math.max(0,.03-x)*.35+Math.max(0,x-.045)*1.0)/.03)),lip=z>.06&&y<-.042&&y>-.056&&x<.036?1:0,b=Math.max(jaw,lip)*.26*(z>-.045&&y>-.14?1:0);const so=Math.max(0,1-Math.hypot(p[0]/s-.052,(y+.012)*1.6)/.022)*.45*(z>.03?1:0);const ck=Math.max(0,1-Math.hypot(x-.05,y+.022)/.028)*.1;const m=(1-b*.72)*(1-so);return[(.75+ck)*m,(.49-ck*.3)*m*(1-b*.05),.33*m*(1+b*.35)]},'head',{h:.006,mr:[0,.55,0,1]});
add('eyes',H.eyes,[[-.09,hy-.05,.03],[.09,hy+.05,.16]],'#f9f3ea','head',{h:.0065,mr:[0,.25],noAO:1});
add('neck',i(H.neck,pl([0,1,0],hy-.06)),[[-.13,1.36,-.14],[.13,hy-.04,.11]],SK,['chest','neck','head'],{h:.0105,mr:[0,.55,0,1]});
const crop=sub(disp(off(H.skull,.0125),p=>.0016*Math.sin(p[0]*210)*Math.sin(p[1]*190+p[2]*160)),A(su(.02,ell([0,-.03,.118],[.079,.084,.085]),box([0,-.13,.05],[.12,.07,.1],.02),mir(ell([.094,-.05,.028],[.022,.04,.026])))),.005);
add('hair',crop,[[-.13,hy-.12,-.16],[.13,hy+.16,.13]],(p,n)=>[.12+.07*Math.max(0,n[1]),.08+.05*Math.max(0,n[1]),.1+.07*Math.max(0,n[1])],'head',{h:.0092,mr:[0,.7]});
// the headband that carries the mask, and its two hinges
add('band',sis(.003,off(crop,.009),p=>-off(crop,-.006)(p),A(rot(slab([0,1,0],.052,.0125),[0,.05,0],[-6,0,0]))),[[-.15,hy,-.18],[.15,hy+.12,.15]],LK,'head',{h:.0072,mr:hide});
const HG=[0,hy+.024*s,.0];
raw('hinge',both(join(lathe([.108*s-.004,HG[1],HG[2]],[1,0,0],[[0,.034],[.012,.034],[.018,.028],[.018,.018],[.026,.016],[.03,.01],[.031,0]],20))),ID,'head',{mr:iron});
/* ---------- the mask, sculpted down over the face ---------- */
B.mask=['head',HG];
const mo=su(.03,sis(.035,box([0,hy-.02,.075],[.137,.158,.13],.05),pl([0,.25,1],.222+hy*.25),pl([0,-.5,1],.262-hy*.5),mir(pl([.62,0,1],.262))),box([0,hy-.115,.12],[.05,.04,.062],.03));
const mi=u(off(mo,-.0115),box([0,hy-.02,-.1],[.3,.3,.108],0)),win=box([0,hy+.03,.2],[.084,.036,.075],.012);
add('mask',sub(sub(mo,mi,.003),win,.004),[[-.16,hy-.2,-.02],[.16,hy+.17,.25]],p=>YE,'mask',{h:.0092,mr:[.25,.3]});
add('glass',sis(.004,off(mo,-.006),p=>-off(mo,-.018)(p),box([0,hy+.03,.2],[.092,.044,.085],.012)),[[-.11,hy-.03,.12],[.11,hy+.09,.24]],(p,n)=>'#0e1a22','mask',{h:.0085,mr:[.3,.06]});
add('slit',sis(.003,off(mo,-.0035),p=>-off(mo,-.02)(p),box([0,hy+.034,.2],[.058,.0065,.085],.004)),[[-.08,hy+.0,.12],[.08,hy+.07,.24]],'#66ffe6','mask',{h:.0056,mr:[0,.2,.9],ao:1});
add('vents',sis(.003,off(mo,.0035),p=>-off(mo,-.01)(p),u(...[0,1,2].map(q=>mir(rot(box([.031,hy-.084-q*.022,.2],[.0205,.0062,.09],.006),[0,hy-.084,.2],[0,0,12]))))),[[-.07,hy-.16,.1],[.07,hy-.06,.27]],ID,'mask',{h:.0062,mr:[.3,.5],ao:.35});
add('mframe',sis(.004,off(mo,.006),p=>-off(mo,-.004)(p),sub(box([0,hy+.03,.2],[.1,.052,.1],.016),box([0,hy+.03,.2],[.083,.035,.2],.012))),[[-.12,hy-.04,.12],[.12,hy+.1,.26]],YD,'mask',{h:.0066,mr:[.6,.3]});
add('mrim',sis(.004,off(mo,.006),p=>-off(mo,-.013)(p),slab([0,0,1],.02,.0105)),[[-.17,hy-.21,-.01],[.17,hy+.17,.06]],ID,'mask',{h:.0078,mr:iron});
raw('mbolts',both(join(...[[.09,.115],[.098,-.048]].map(([x,y])=>{let z=.3,q;for(let k=0;k<60;k++){q=mo([x,hy+y,z]);if(q<.001)break;z-=q*.8}return bolt([x,hy+y,z],[.4,0,1],.0125)}))),IL,'mask',{mr:iron});
/* ---------- shirt, apron, trousers ---------- */
const wr=j.wr,el=j.el,sh=j.sh,mid=[0,1,2].map(k=>sh[k]+(el[k]-sh[k])*.68);
const fold=p=>.0045*Math.sin(p[1]*48+Math.sin(p[0]*22)*2+p[2]*20)*Math.max(0,1-Math.abs(p[1]-1.13)/.16);
const sleeve=mir(sis(.01,su(.04,off(H.arm,.02),cap(sh,mid,.098,.086)),p=>((p[0]-mid[0])-(p[1]-mid[1]))*.7071-.02));
const shirt=disp(su(.045,off(H.torso,.007),sleeve,off(H.pelvis,.006)),fold);
add('shirt',sub(i(shirt,p=>.985-p[1]),su(.02,cap([0,1.545,.05],[0,1.75,.06],.066,.1),p=>Math.max(Math.abs(p[0])-Math.max(0,p[1]-1.4)*.42,-p[2],p[1]-1.6)),.008),[[-.56,.96,-.26],[.56,1.65,.26]],SH,['hips','spine','chest','neck','uaL','uaR'],{h:.0158,k:26,mr:cloth});
const cd=[.7071,-.7071,0],cuff=(t,r,h)=>{const c=[0,1,2].map(k=>sh[k]+(el[k]-sh[k])*t);return p=>{const v=[Math.abs(p[0])-c[0],p[1]-c[1],p[2]-c[2]],a=(v[0]-v[1])*.7071,d=Math.hypot(v[0]+a*-.7071,v[1]+a*.7071,v[2]);return Math.hypot(Math.max(0,Math.abs(a)-h),d-r)-.012}};
add('cuffs',cuff(.66,.088,.026),[[-.6,1.15,-.12],[.6,1.5,.1]],SD,['uaL','uaR'],{h:.0105,mr:cloth});
const collar=sis(.005,p=>Math.abs(sc(cyl([0,1.565,.0],.104,.2),[0,1.565,.0],[1,1,.92])(p))-.008,p=>1.5-p[1]+Math.max(0,p[2])*.1,p=>p[1]-1.575+Math.max(0,p[2])*.22,p=>-Math.abs(p[0])+Math.max(0,p[2])*.42);
add('collar',collar,[[-.14,1.46,-.14],[.14,1.62,.14]],SD,['chest','neck'],{h:.0085,mr:cloth});
add('skinarm',mir(i(su(.03,H.arm,H.fore),p=>((mid[0]-p[0])-(mid[1]-p[1]))*.7071-.045)),[[-.56,1.05,-.13],[.56,1.45,.13]],SK,['uaL','uaR','faL','faR'],{h:.0135,k:40,mr:[0,.55,0,.8]});
// bib: a hide that follows the chest, cut to shape, with a rolled edge and stitches
const wide=y=>y>1.2?.128+Math.max(0,1.42-y)*.32:.2+Math.max(0,1.2-y)*.5,ax=off(H.torso,.0),front=p=>.0-p[2];
const bibc=p=>Math.max(Math.abs(p[0])-wide(p[1]),p[1]-1.43,.985-p[1],-.05-p[2]+Math.max(0,1.2-p[1])*-.3);
const bib=sis(.006,off(H.torso,.034),p=>-off(H.torso,.012)(p),bibc);
const soot=p=>{const n=no([p[0]*.5,p[1]*.6,p[2]*.5]);const k=.96+n*.13-Math.max(0,no(p)-.6)*.35;return[.66*k,.405*k,.247*k]};
add('bib',bib,[[-.32,.95,-.12],[.32,1.46,.3]],soot,['hips','spine','chest'],{h:.0125,k:24,mr:hide});
const edge=(f,w,a,b)=>sis(.003,off(H.torso,a),p=>-off(H.torso,b)(p),p=>Math.abs(f(p)+w)-.006);
add('bibedge',sis(.003,off(H.torso,.04),p=>-off(H.torso,.014)(p),p=>Math.abs(Math.max(Math.abs(p[0])-wide(p[1]),p[1]-1.43)+.005)-.0085,p=>1.0-p[1],p=>-.02-p[2]),[[-.32,.97,-.1],[.32,1.46,.3]],LD,['hips','spine','chest'],{h:.0085,k:24,mr:hide});
add('pocket',u(sis(.004,off(H.torso,.046),p=>-off(H.torso,.03)(p),box([.05,1.31,.1],[.052,.05,.2],.012)),sis(.004,off(H.torso,.051),p=>-off(H.torso,.03)(p),box([.05,1.35,.1],[.056,.0155,.2],.006))),[[-.03,1.24,.1],[.13,1.39,.3]],p=>p[1]>1.334?LD:LE,'chest',{h:.0075,mr:hide});
raw('pencil',join(lathe([.03,1.325,.222],[.05,1,-.3],disc(.085,.0075,.002),6)),YE,'chest',{mr:[0,.5]});raw('tongs',join(lathe([.068,1.325,.218],[-.06,1,-.3],disc(.09,.0085,.003),8),lathe([.0626,1.408,.193],[.3,1,0],disc(.02,.012,.004),8)),IL,'chest',{mr:iron});
// straps over the shoulders to a ring on the back
const st=sis(.005,off(shirt,.014),p=>-off(shirt,-.004)(p),p=>1.36-p[1]-(p[2]<0?.3:0),p=>Math.abs(Math.abs(p[0])-(p[2]>0?.1+Math.max(0,p[1]-1.42)*.5:.13-Math.max(0,1.5-p[1])*.42))-.019);
add('straps',st,[[-.2,1.06,-.24],[.2,1.62,.27]],LD,['spine','chest'],{h:.0088,k:24,mr:hide});
raw('buckles',both(join(lathe([.103,1.41,.196],[.1,.2,1],[[0,.026],[.008,.03],[.014,.026],[.014,.016],[.006,.015]],14))),BR,'chest',{mr:brass});
add('belt',sis(.006,off(H.belly,.046),p=>-off(H.belly,.012)(p),slab([0,1,.03],1.035,.027)),[[-.28,.97,-.22],[.28,1.1,.24]],LK,['hips','spine'],{h:.0095,mr:hide});
// skirt of the apron: two hinged lengths that swing and are pushed by the knees
B.ap1=['hips',[0,1.0,.15]];B.ap2=['ap1',[0,.76,.2]];K.ap1=[[0,.97,.17],[0,.8,.2],.02];K.ap2=[[0,.7,.2],[0,.5,.2],.02];
const sk0=p=>{const y=p[1],f=1+Math.max(0,1.0-y)*.22,w=.0055*Math.sin(p[0]*46+y*4)*Math.min(1,(1.02-y)*3.2);return(Math.hypot(p[0]/(.255*f),p[2]/(.2*f))-1)*.2*f+w};
const cutk=p=>Math.max(.505+Math.abs(p[0])*.1-p[1],p[1]-1.03,Math.abs(p[0])-.235-Math.max(0,.8-p[1])*.1,.03-p[2]);
const skirt=sis(.006,p=>Math.abs(sk0(p))-.0095,cutk);
add('skirt',skirt,[[-.31,.48,.0],[.31,1.05,.3]],p=>{const c=soot(p),e=Math.min(1,Math.max(0,(.56-p[1])/.05));return c.map(v=>v*(1-.25*e))},['hips','ap1','ap2'],{h:.0125,k:26,mr:hide});
add('hem',sis(.003,p=>Math.abs(sk0(p))-.0155,p=>Math.abs(cutk(p)+.004)-.0085,p=>p[1]-.96),[[-.31,.48,.0],[.31,1.0,.31]],LD,['hips','ap1','ap2'],{h:.0098,k:26,mr:hide});
const pk=x=>sis(.004,p=>Math.abs(sk0(p)-.014)-.008,box([x,.8,.2],[.07,.062,.12],.014));add('spocket',mir(pk(.105)),[[-.2,.7,.12],[.2,.9,.3]],p=>p[1]>.838?LD:LE,'ap1',{h:.0085,mr:hide});
raw('srivets',both(join(...[[.044,.85],[.165,.85]].map(([x,y])=>{const z=.232*Math.sqrt(Math.max(.1,1-(x/.262)**2));return bolt([x,y,z],[x*2,0,1],.0095)}))),BR,'ap1',{mr:brass});
const tro=disp(su(.05,off(H.pelvis,.018),off(H.legs,.022),mir(cap([j.knee[0],.42,-.0],[j.ank[0],.27,-.01],.08,.082))),p=>.006*Math.sin(p[1]*55+p[2]*22+Math.sin(p[0]*30)*1.2)*Math.max(0,1-Math.abs(p[1]-.34)/.22));
add('trousers',i(tro,p=>.23-p[1],p=>p[1]-1.03),[[-.32,.21,-.22],[.32,1.05,.22]],p=>Math.abs(Math.abs(p[0])-(.17+(p[1]-.5)*.07))<.007&&Math.abs(p[2])<.03?TD:TR,['hips','thL','thR','shL','shR'],{h:.0155,k:34,mr:cloth});
/* ---------- boots with iron toecaps, gauntlets ---------- */
const bx=j.ank[0],boot=mir(su(.035,cap([bx,.27,-.012],[bx,.1,-.032],.088,.078),cap([bx,.065,-.055],[bx+.004,.06,.09],.07,.072),ell([bx+.007,.06,.14],[.08,.064,.075]))),fl=p=>.0-p[1];
add('boots',i(boot,fl),[[-.25,-.02,-.17],[.25,.38,.25]],p=>p[1]<.03?BK:'#7a4a30',['ftL','ftR'],{h:.0125,mr:hide});
add('soles',i(mir(su(.02,cap([bx,.02,-.06],[bx+.005,.02,.14],.083,.09))),p=>-p[1],p=>p[1]-.036),[[-.27,-.02,-.17],[.27,.05,.26]],BK,['ftL','ftR'],{h:.014,mr:[0,.8]});
add('toecap',sis(.008,off(boot,.0105),p=>-off(boot,-.006)(p),p=>.102+p[1]*.18-p[2],p=>.03-p[1]),[[-.25,.02,.08],[.25,.16,.25]],IL,['ftL','ftR'],{h:.0095,mr:iron});
add('bstrap',sis(.004,off(boot,.012),p=>-off(boot,-.004)(p),p=>Math.min(Math.abs(p[1]-.235+p[2]*.1)-.017,Math.abs(p[1]-.155+p[2]*.35)-.015),p=>.1-p[1]),[[-.27,.09,-.15],[.27,.3,.12]],LK,['ftL','ftR'],{h:.0105,mr:hide});
raw('bbuck',join(...[1,-1].map(m=>join(lathe([m*(bx+.088),.235,.03],[m,0,.3],disc(.012,.021,.004),10),lathe([m*(bx+.076),.15,.035],[m,0,.4],disc(.014,.02,.004),10)))),BR,['ftL','ftR'],{mr:brass});
const g1=sub(cap([0,.0,0],[0,.2,0],.062,.106),cap([0,-.05,0],[0,.27,0],.04,.084),.004);
add('gaunt',H.onArm(sis(.007,g1,p=>.0-p[1],p=>p[1]-(.195+.018*Math.cos(Math.atan2(p[0],p[2])*4)))),[[-.72,.88,-.16],[.72,1.36,.16]],soot,['faL','faR'],{h:.0112,mr:hide});
add('gtrim',H.onArm(u(sis(.003,off(g1,.006),p=>-off(g1,-.004)(p),p=>Math.abs(p[1]-(.183+.018*Math.cos(Math.atan2(p[0],p[2])*4)))-.0115),sis(.003,off(g1,.007),p=>-off(g1,-.004)(p),p=>Math.abs(p[1]-.045)-.014))),[[-.72,.88,-.16],[.72,1.37,.16]],LD,['faL','faR'],{h:.0092,mr:hide});
// iron strike plates on the backs of the forearms, that ring when they meet
add('gplate',H.onArm(u(sis(.006,off(g1,.013),p=>-off(g1,-.002)(p),p=>Math.abs(p[1]-.112)-.05,p=>.022-p[0]*.9+Math.abs(p[2])*.35))),[[-.74,.9,-.12],[.74,1.36,.12]],IL,['faL','faR'],{h:.0085,mr:iron});
add('gloves',H.fist,[[-.76,.82,-.13],[.76,1.16,.15]],p=>'#8c5233',['haL','haR'],{h:.0088,mr:hide});
/* ---------- the anvil (its middle at AO), the hot one, the hammer, the chain ---------- */
const AO=[0,.6,-1.3],an=[AO[0],AO[1],AO[2]];B.anvil=['hips',AO];B.hot=['hips',AO];
const q=(x,y,z)=>[an[0]+x,an[1]+y,an[2]+z];// horn towards +z
const face=box(q(0,.145,-.07),[.092,.052,.235],.014),horn=p=>{const t=(p[2]-an[2]-.14)/.27,r=.075*Math.sqrt(Math.max(.0,1-Math.max(0,t)**1.7)),y=p[1]-an[1]-.135-Math.max(0,t)*.035;return Math.max(Math.hypot(p[0]-an[0],y)-r,an[2]+.12-p[2],p[2]-an[2]-.415)*.8};
const step=box(q(0,.118,.15),[.074,.052,.04],.012);
const waist=p=>{const y=p[1]-an[1],k=Math.min(1,Math.abs(y+.02)/.13),z=p[2]-an[2]+.02;return Math.max(sc(cyl([0,0,0],.1,1),[0,0,0],[.52+.36*k*k,1,1.1+.7*k*k])([p[0]-an[0],0,z]),Math.abs(y+.01)-.125)*.75};
const foot=su(.02,box(q(0,-.165,-.02),[.125,.035,.215],.014),mir(p=>box(q(.085,-.155,-.02),[.07,.026,.13],.012)(p)));
const feet=sub(foot,u(box(q(0,-.21,-.02),[.3,.026,.09],.02),cyl(q(0,-.21,-.02),.06,.4,2)),.01);
const anv=sub(su(.028,su(.012,face,step,horn),waist,feet),u(box(q(.03,.2,-.24),[.016,.03,.016],.002),cyl(q(-.035,.2,-.25),.012,.03,1)),.002);
const worn=p=>{const y=p[1]-an[1];return y>.185?IL:y>.09&&no(p)>.25?'#a5b0c8':y<-.13?'#76829c':no([p[0],p[1]*.7,p[2]])>.35?'#5c667f':'#6c7791'};
const abox=[[an[0]-.18,an[1]-.22,an[2]-.33],[an[0]+.18,an[1]+.23,an[2]+.44]];
add('anvil',disp(anv,p=>.0022*no([p[0]*1.6,p[1]*1.6,p[2]*1.6])),abox,worn,'anvil',{h:.0128,mr:[.82,.38]});
add('hot',off(anv,.0045),abox,(p,n)=>{const y=(p[1]-an[1]+.2)/.4;return y>.85?'#fff7d0':[1,.36+.5*y,.08+.45*y*y]},'hot',{h:.025,mr:p=>[0,.5,.55+.45*Math.min(1,Math.max(0,(p[1]-an[1]+.2)/.4))],ao:1,noAO:1});
raw('ring',join((()=>{const V=[],N=[],I=[];for(let a=0;a<=16;a++)for(let b=0;b<8;b++){const g=a/16*3.1416,h=b/8*6.2832,R=.055,r=.0165;V.push(q(0,.2+(R+r*Math.cos(h))*Math.sin(g)*1.15,-.03+(R+r*Math.cos(h))*Math.cos(g)));N.push([0,0,0].map((_,k)=>[Math.sin(h),Math.cos(h)*Math.sin(g),Math.cos(h)*Math.cos(g)][k]))}for(let a=0;a<16;a++)for(let b=0;b<8;b++){const e=a*8+b,f=a*8+(b+1)%8;I.push(e,f,e+8,f,f+8,e+8)}return orient({V,N,I})})(),...[1,-1].map(m=>lathe(q(0,.195,-.03+m*.055),[0,1,0],disc(.018,.028,.006),12))),ID,'anvil',{mr:iron});
// hammer: hangs from the belt until it is wanted
const HM=[-.6,.5,-1.3];B.ham=['hips',HM];
raw('haft',lathe([HM[0],HM[1]-.1,HM[2]],[0,1,0],[[0,0],[0,.02],[.01,.024],[.13,.02],[.3,.016],[.47,.019],[.5,.019]],12),'#c98a52','ham',{mr:[0,.6]});
raw('hgrip',lathe([HM[0],HM[1]-.075,HM[2]],[0,1,0],[[0,.022],[.004,.027],[.13,.024],[.134,.02]],12),LK,'ham',{mr:hide});
add('hhead',u(box([HM[0],HM[1]+.36,HM[2]],[.047,.047,.11],.014),...[1,-1].map(m=>cyl([HM[0],HM[1]+.36,HM[2]+m*.105],.056,.024,2,.01))),[[HM[0]-.08,HM[1]+.28,HM[2]-.15],[HM[0]+.08,HM[1]+.44,HM[2]+.15]],p=>Math.abs(p[2]-HM[2])>.08?IL:ID,'ham',{h:.0098,mr:iron});
raw('hband',join(...[1,-1].map(m=>lathe([HM[0],HM[1]+.36,HM[2]+m*.066-.008],[0,0,1],disc(.016,.064,.004),14))),BR,'ham',{mr:brass});
const link=(c,flat)=>{const V=[],N=[],I=[],n=16,m=7,r=.0125,a=.03,b=.022;for(let e=0;e<n;e++)for(let f=0;f<m;f++){const g=e/n*6.2832,h=f/m*6.2832,cx=Math.cos(g)*b,cy=Math.sin(g)*b+Math.sign(Math.sin(g))*a*Math.min(1,Math.abs(Math.sin(g))*3),nx=Math.cos(g),ny=Math.sin(g),d=r*Math.cos(h),z=r*Math.sin(h),x=cx+nx*d,y=cy+ny*d;V.push([c[0]+(flat?x:z),c[1]+y,c[2]+(flat?z:x)]);const nn=[nx*Math.cos(h),ny*Math.cos(h),Math.sin(h)];N.push(flat?nn:[nn[2],nn[1],nn[0]])}for(let e=0;e<n;e++)for(let f=0;f<m;f++){const A=e*m+f,C=e*m+(f+1)%m,D=((e+1)%n)*m+f,E=((e+1)%n)*m+(f+1)%m;I.push(A,C,D,C,E,D)}return orient({V,N,I})};
for(let k=0;k<16;k++){const c=[.5,.3+k*.095,-1.3];B['k'+k]=['hips',c];raw('k'+k,link(c,k%2),k%2?IR:'#a9b4ca','k'+k,{mr:iron,ao:1})}
require('./bake')('tex',{bones:B,skin:K,parts:P,decals:H.decals,pts:Object.assign({hc},j)});
