/* Rhonda Rivet: a small woman in a harness, between two enormous hydraulic arms. She is sculpted at full size and scaled down (Z);
   the machine is sculpted in real metres with its arms straight out along x, so that every barrel and ram is round and crisp. */
const S=require('./sdf'),{sis,mir,u,su,sub,i,off,cap,sph,ell,box,tor,cyl,pl,rot,disp,sc}=S;
const Z=.75;
const o={hipX:.09,hipY:.9,pel:.94,kneeY:.49,ankY:.1,hipW:.142,spine:1.04,waist:.108,chest:1.155,chestW:.138,neck:1.345,head:1.4,shX:.158,shY:1.305,ua:.24,fa:.225,b:.98,ab:.86,hs:1.3,hand:1.15,face:{jaw:.9,nose:.85}};
const H=require('./human')(o),j=H.j,A=H.inHead,hc=H.hc,s=o.hs;
const B={},K={},m3=p=>p.map(v=>v*Z),nm={ua:'oa',fa:'ob',ha:'oc'},rn=b=>b&&b.replace(/^(ua|fa|ha)([LR])$/,(_,a,q)=>nm[a]+q);
for(const b in H.bones)B[rn(b)]=[rn(H.bones[b][0]),m3(H.bones[b][1])];for(const b in H.skin)K[rn(b)]=[m3(H.skin[b][0]),m3(H.skin[b][1]),H.skin[b][2]*Z];
const OR='#ff7f1c',OD='#c9500f',DK='#2c1a3a',PU='#553063',PD='#3a2148',ST='#b9c6d8',SD='#77839a',HV='#d9f032',CY='#7fe9ff',SK='#f0bd92',HA='#7a2438',CR='#f3f6ff',BK='#1a1022',YE='#ffd21f';
const chrome=[.9,.12],steel=[.8,.34],paint=[.12,.36],rub=[0,.8];
const P=[],add=(n,f,b,c,bn,x={})=>P.push(Object.assign({n,f,box:b,c,b:bn},x));
// the same, for her body: in full-size units
const her=(n,f,b,c,bn,x={})=>add(n,p=>f([p[0]/Z,p[1]/Z,p[2]/Z])*Z,b.map(m3),typeof c==='function'?(p,q)=>c([p[0]/Z,p[1]/Z,p[2]/Z],q):c,typeof bn==='string'?rn(bn):bn.map(rn),x);
const slab=(n,d,w)=>p=>Math.abs(pl(n,d)(p))-w,hy=hc[1];
/* ---------- Rhonda ---------- */
her('face',su(.012,H.face,H.ears),[[-.15,hy-.18,-.16],[.15,hy+.18,.19]],p=>{const y=(p[1]-hy)/s,x=p[0]/s,z=p[2]-hc[2];if((x/.02)**2+((y+.0645)/.0115)**2<1&&z>.08)return'#c4675a';const ck=Math.max(0,1-Math.hypot(Math.abs(x)-.047,y+.03)/.028);if(z>.06){for(const f of[[.04,-.026],[.05,-.034],[.057,-.022],[.047,-.017]])if(Math.hypot(Math.abs(x)-f[0],y-f[1])<.0028)return'#c98058';const g=Math.abs((y+.047)+(x+.052)*.5);if(x<-.034&&x>-.068&&g<.006)return'#6b4a4a'}return[.94-ck*.02,.735-ck*.13,.57-ck*.12]},'head',{h:.0052,mr:[0,.55,0,1]});
her('eyes',H.eyes,[[-.09,hy-.05,.03],[.09,hy+.05,.16]],'#f9f5ec','head',{h:.006,mr:[0,.25],noAO:1});
her('neck',i(H.neck,pl([0,1,0],hy-.06)),[[-.1,1.25,-.11],[.1,hy-.04,.09]],SK,['chest','neck','head'],{h:.008,mr:[0,.55,0,1]});
// hair: swept back into a bun, a loose curl at each ear
const strand=p=>-.0045*Math.sin(Math.atan2(p[0],p[1]-hy+.02)*26+p[2]*20)-.0022*Math.sin(Math.atan2(p[0],p[1]-hy+.02)*61);
const hair=sub(disp(su(.04,off(H.skull,.013),A(ell([0,.045,-.04],[.092,.092,.095]))),strand),A(su(.03,ell([0,-.028,.115],[.076,.084,.085]),box([0,-.13,.03],[.12,.065,.1],.02),mir(ell([.098,-.05,.02],[.03,.045,.035])))),.006);
her('hair',hair,[[-.16,hy-.13,-.2],[.16,hy+.18,.15]],(p,n)=>{const t=.75+.35*Math.max(0,n[1]);return[.5*t,.13*t,.2*t]},'head',{h:.0072,mr:[0,.5]});
const bc=[0,hy+.115,-.135];B.bun=['head',m3([0,hy+.08,-.09])];
her('bun',disp(ell(bc,[.082,.076,.078]),p=>{const x=p[0]-bc[0],y=p[1]-bc[1],z=p[2]-bc[2],a=Math.atan2(y-z*.3,x);return-.006*Math.sin(a*2+Math.hypot(x,y,z)*0+Math.atan2(z,Math.hypot(x,y))*9)}),[[-.12,hy,-.25],[.12,hy+.23,-.03]],(p,n)=>{const t=.8+.3*Math.max(0,n[1]);return[.52*t,.135*t,.21*t]},'bun',{h:.0062,mr:[0,.5]});
her('bunband',rot(tor([0,hy+.07,-.095],.05,.012),[0,hy+.07,-.095],[-40,0,0]),[[-.09,hy,-.17],[.09,hy+.14,-.02]],HV,'bun',{h:.0055,mr:[0,.7]});
for(const m of[1,-1])P.push({n:'curl'+m,raw:S.blade([[.098,.02,.02],[.112,-.02,.028],[.104,-.06,.03],[.116,-.088,.034],[.108,-.1,.044]].map(q=>[(q[0]*s+hc[0])*m*Z,(q[1]*s+hc[1])*Z,(q[2]*s+hc[2])*Z]),.0125,.008,[0,0,1]),b:'head',ao:.9,mr:[0,.5],c:HA});
// welding goggles pushed up on the forehead
const gy=.062,gp=A(mir(rot(cyl([.034,gy,.098],.0275,.017,2,.004),[.034,gy,.098],[-24,14,0]))),gin=A(mir(rot(cyl([.034,gy,.108],.0205,.02,2,.003),[.034,gy,.098],[-24,14,0])));
her('goggles',u(sub(gp,gin,.002),A(cap([-.012,gy+.002,.112],[.012,gy+.002,.112],.007)),A(mir(rot(tor([.034,gy,.113],.0245,.0042,2),[.034,gy,.098],[-24,14,0])))),[[-.1,hy+.01,.05],[.1,hy+.15,.19]],p=>'#33203f','head',{h:.0045,mr:[.5,.3]});
her('lens',A(mir(rot(ell([.034,gy,.104],[.0215,.0215,.011]),[.034,gy,.098],[-24,14,0]))),[[-.1,hy+.01,.05],[.1,hy+.15,.19]],(p,n)=>n[1]>.62?'#e8fdff':CY,'head',{h:.0045,mr:[.1,.06,.35],ao:1});
her('gstrap',sis(.003,off(hair,.007),p=>-off(hair,-.004)(p),A(rot(slab([0,1,0],.056,.0095),[0,.05,0],[-8,0,0])),p=>p[2]-hc[2]-.085),[[-.17,hy,-.2],[.17,hy+.16,.13]],DK,'head',{h:.0062,mr:rub});
// shirt, vest, harness
const suit=su(.04,off(H.torso,.004),mir(off(su(.03,H.arm,H.fore),.006)),off(H.pelvis,.004));
const wr=j.wr,sleeve=p=>p[1]<wr[1]+.09?1:0;
her('shirt',sub(suit,cap([0,1.35,.03],[0,1.5,.03],.05,.08),.01),[[-.55,.8,-.17],[.55,1.42,.17]],PU,['hips','spine','chest','neck','uaL','uaR','faL','faR','haL','haR'],{h:.013,k:34,mr:[0,.85]});
const fold=p=>.004*Math.sin(p[1]*62+p[2]*25+Math.sin(p[0]*40)*1.2)*Math.max(0,1-Math.abs(p[1]-.3)/.24);
const tro=disp(su(.05,off(H.pelvis,.006),off(H.legs,.016),mir(cap([j.knee[0],.42,-.0],[j.ank[0],.24,-.01],.062,.078))),fold);
const armcut=mir(ell([.2,1.3,-.01],[.066,.1,.12])),neckv=su(.02,cap([0,1.4,.02],[0,1.6,.04],.06,.1),p=>Math.max(Math.abs(p[0])-Math.max(0,(p[1]-1.18)*.3),-p[2],p[1]-1.42));
const vest=sub(sub(sis(.008,off(H.torso,.026),p=>-off(H.torso,.006)(p),p=>.93+.012*Math.cos(Math.atan2(p[0],p[2])*6)-p[1],p=>p[1]-1.37),neckv,.01),armcut,.01);
her('vest',disp(vest,p=>.003*Math.sin(p[1]*70+p[0]*30)*(p[1]<1.12?1:.2)),[[-.24,.88,-.18],[.24,1.4,.2]],HV,['hips','spine','chest'],{h:.0105,k:24,mr:[0,.6,.1]});
her('bands',u(...[p=>Math.abs(p[1]-1.02)-.021,p=>Math.max(Math.abs(Math.abs(p[0])-.085)-.017,1.035-p[1])].map(q=>sis(.003,off(vest,.009),p=>-off(vest,-.008)(p),q))),[[-.24,.96,-.18],[.24,1.4,.2]],CR,['hips','spine','chest'],{h:.0082,k:24,mr:[.5,.25,.15]});
her('cuffband',sis(.003,off(tro,.009),p=>-off(tro,-.008)(p),slab([0,1,0],.27,.022)),[[-.24,.22,-.14],[.24,.32,.14]],CR,['shL','shR'],{h:.0085,k:36,mr:[.5,.25,.15]});
her('zip',sis(.003,off(H.torso,.031),p=>-off(H.torso,.01)(p),p=>Math.abs(p[0])-.007,p=>-p[2],p=>.94-p[1],p=>p[1]-1.19),[[-.03,.9,0],[.03,1.24,.2]],PD,['hips','spine','chest'],{h:.0062,k:24,mr:steel});
const strap=(f,t=.04)=>sis(.005,off(H.torso,t),p=>-off(H.torso,.012)(p),f);
her('harness',u(strap(p=>Math.max(Math.abs(Math.abs(p[0])-.046-Math.max(0,1.3-p[1])*.12)-.0135,1.05-p[1],-p[2]-.2)),strap(slab([0,1,0],1.135,.0165))),[[-.24,.96,-.2],[.24,1.42,.22]],DK,['spine','chest'],{h:.0074,k:24,mr:[0,.55]});
her('hbuckle',u(cyl([0,1.135,.152],.034,.016,2,.006),...[0,1,2,3].map(q=>sph([Math.cos(q*1.57+.78)*.024,1.135+Math.sin(q*1.57+.78)*.024,.17],.0055))),[[-.06,1.07,.1],[.06,1.2,.2]],p=>Math.hypot(p[0],p[1]-1.135)<.013?'#ff3f38':ST,'chest',{h:.0045,mr:steel});
her('belt',sis(.005,off(H.belly,.03),p=>-off(H.belly,.003)(p),slab([0,1,.08],.95,.02)),[[-.2,.88,-.17],[.2,1.02,.17]],BK,['hips','spine'],{h:.0068,mr:[0,.5]});
her('bbuckle',u(box([0,.94,.128],[.032,.024,.01],.006)),[[-.05,.9,.1],[.05,.98,.15]],YE,'hips',{h:.0045,mr:[.7,.3]});
her('pouch',mir(u(box([.158,.885,.02],[.03,.05,.05],.014),box([.165,.925,.02],[.034,.018,.054],.01))),[[-.22,.81,-.06],[.22,.96,.1]],p=>p[1]>.906?'#8a5230':'#a8673f','hips',{h:.0075,mr:[0,.6]});
// a spanner in the left pouch
her('spanner',sub(u(cap([.166,.9,.03],[.17,1.0,.03],.0095),cyl([.171,1.02,.03],.027,.008,0,.003)),box([.171,1.045,.03],[.05,.024,.0105],0)),[[.13,.88,-.01],[.21,1.06,.07]],ST,'hips',{h:.0046,mr:steel});
her('trousers',i(tro,p=>.17-p[1],p=>p[1]-.965),[[-.24,.15,-.17],[.24,.98,.17]],p=>{const q=Math.abs(p[0]);return p[2]>.02&&Math.abs(p[1]-.5)<.06&&Math.abs(q-j.knee[0])<.045?PD:'#5e3570'},['hips','thL','thR','shL','shR'],{h:.013,k:36,mr:[0,.85]});
const kp=mir(sis(.008,ell([j.knee[0],.5,.045],[.05,.062,.04]),p=>.02-p[2]));her('kneepad',kp,[[-.17,.42,.0],[.17,.58,.1]],OR,['shL','shR'],{h:.0068,mr:paint});
const ax=j.ank[0],boot=mir(su(.03,cap([ax,.2,-.02],[ax,.09,-.03],.062,.062),cap([ax,.06,-.045],[ax+.004,.055,.07],.058,.06),ell([ax+.006,.056,.105],[.068,.056,.075]))),flat=p=>.0-p[1];
her('boots',disp(i(boot,flat),p=>p[1]<.036?-.006:0),[[-.2,-.02,-.14],[.2,.27,.21]],p=>p[1]<.037?CY:p[2]>.075?ST:'#4a2c3c',['ftL','ftR'],{h:.0095,mr:p=>p[1]>.037&&p[2]>.075?steel:[0,.6]});
her('laces',mir(u(...[0,1,2].map(q=>cap([ax-.026,.12+q*.028,.036-q*.006],[ax+.026,.128+q*.028,.036-q*.006],.0065)))),[[-.18,.1,-.01],[.18,.21,.07]],CR,['ftL','ftR'],{h:.0052,mr:[0,.8]});
her('gloves',u(H.fist,H.onArm(sis(.005,cap([0,0,0],[0,.075,0],.034,.05),p=>-cap([0,-.02,0],[0,.1,0],.022,.04)(p),p=>p[1]-.07))),[[-.62,.74,-.12],[.62,1.12,.13]],p=>'#ffb12e',['haL','haR'],{h:.0066,mr:[0,.6]});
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
/* ---------- the machine's body: engine, stacks, yoke, control sticks (metres) ---------- */
const sy=1.05,sz=-.07,SX=.4,EX=.8,WX=1.46;
add('engine',sub(u(box([0,.95,-.25],[.165,.2,.095],.035),box([0,.78,-.24],[.13,.07,.085],.03)),box([0,.95,-.36],[.112,.12,.035],.012),.004),[[-.2,.68,-.38],[.2,1.18,-.12]],OR,'chest',{h:.0125,mr:paint});
add('grille',u(...[0,1,2,3,4,5].map(q=>rot(box([0,.855+q*.038,-.336],[.108,.0045,.02],.003),[0,.855+q*.038,-.336],[-35,0,0]))),[[-.12,.82,-.37],[.12,1.08,-.3]],ST,'chest',{h:.0085,mr:steel});
add('grillein',box([0,.95,-.318],[.112,.12,.004],.002),[[-.12,.82,-.33],[.12,1.08,-.305]],BK,'chest',{h:.02,mr:rub});
add('sump',box([0,.755,-.24],[.135,.03,.09],.02),[[-.15,.71,-.35],[.15,.8,-.13]],PD,'chest',{h:.0125,mr:steel});
add('backplate',box([0,.93,-.145],[.12,.17,.02],.012),[[-.15,.74,-.18],[.15,1.12,-.11]],DK,'chest',{h:.013,mr:rub});
raw('erivets',both(join(...[[.138,1.108,-.342],[.138,.81,-.334]].map(q=>bolt(q,[0,0,-1])),...[[.164,.86,-.25],[.164,1.05,-.25]].map(q=>bolt(q,[1,0,0])))),ST,'chest',{mr:steel});
// two exhaust stacks with flapping lids, and a warning lamp
const stk=[.105,1.06,-.27],sax=nz([0,1,-.03]);
raw('stacks',both(join(lathe(stk,sax,[[0,.0],[0,.036],[.05,.036],[.056,.027],[.24,.027],[.246,.034],[.258,.034],[.264,.027],[.3,.027]],16))),ST,'chest',{mr:chrome});
raw('heat',both(lathe(stk,sax,[[.3,.027],[.3,.034],[.306,.039],[.396,.039],[.402,.036],[.402,.03],[.33,.028],[.33,0]],16)),'#54404f','chest',{mr:[.6,.5]});
raw('heatring',both(join(...[.32,.35,.38].map(t=>lathe(stk,sax,[[t-.006,.038],[t-.003,.0425],[t+.003,.0425],[t+.006,.038]],16)))),SD,'chest',{mr:steel});
for(const[n,m]of[['L',1],['R',-1]]){B['lid'+n]=['chest',[.105*m,1.468,-.325]];raw('lid'+n,join(lathe([.105*m,1.468,-.284],[0,1,0],disc(.01,.043,.003),16),lathe([.08*m,1.47,-.326],[m,0,0],disc(.05,.0085,.002),8)),SD,'lid'+n,{mr:steel})}
B.lamp=['chest',[0,1.27,-.27]];
raw('lampbase',lathe([0,1.1,-.27],[0,1,0],[[0,.034],[.05,.03],[.055,.046],[.1,.046],[.106,.04],[.106,0]],18),DK,'chest',{mr:steel});
raw('lamp',lathe([0,1.206,-.27],[0,1,0],[[0,.037],[.05,.037],[.072,.029],[.084,.015],[.087,0]],18),(p,n)=>n[1]>.6?'#fff0b8':'#ffa52e','lamp',{mr:[0,.1,.8],ao:1});
raw('lampcage',join(lathe([0,1.24,-.27],[0,1,0],[[-.004,.038],[-.002,.043],[.002,.043],[.004,.038]],18)),DK,'lamp',{mr:steel});
// yoke: from the engine out to the shoulder housings
add('yoke',mir(su(.03,cap([.1,1.05,-.22],[.27,1.1,-.18],.055),cap([.27,1.1,-.18],[SX-.03,sy,sz],.055,.075))),[[-.46,.95,-.33],[.46,1.2,.06]],PU,'chest',{h:.0135,mr:[.4,.4]});
raw('ybolts',both(join(...[[.2,1.137,-.2],[.27,1.155,-.18],[.33,1.138,-.13]].map(q=>bolt(q,[.1,1,0],.014)))),ST,'chest',{mr:steel});
for(const g of[1,-1]){const o=[SX,sy,sz],a=[0,0,g];raw('housing'+g,both(lathe(o,a,[[0,.135],[.076,.135],[.092,.128],[.1,.116],[.1,.094],[.09,.09],[.09,.088]],36)),OR,'chest',{mr:paint});raw('hrim'+g,both(lathe(o,a,[[.09,.09],[.09,.052],[.094,.05]],24)),DK,'chest',{mr:steel});raw('hcap'+g,both(lathe(o,a,[[.09,.05],[.1,.05],[.106,.044],[.112,.02],[.113,0]],24)),(p,n)=>Math.abs(n[2])>.97?'#d8f8ff':CY,'chest',{mr:[.1,.1,.55],ao:1});
 raw('hstripe'+g,both(lathe(o,a,[[.028,.1345],[.03,.1385],[.05,.1385],[.052,.1345]],36)),BK,'chest',{mr:paint});
 raw('hbolts'+g,both(join(...[...Array(6)].map((_,k)=>{const q=k/6*6.2832;return bolt([SX+Math.cos(q)*.071,sy+Math.sin(q)*.071,sz+g*.09],a)}))),ST,'chest',{mr:steel})}
// control sticks
add('sticks',mir(u(cap([.15,.83,-.14],[.185,.82,.05],.017),cap([.185,.82,.05],[.18,.835,.17],.017))),[[-.23,.78,-.18],[.23,.88,.21]],SD,'chest',{h:.0085,mr:steel});
raw('stickbox',both(lathe([.18,.832,.175],[0,1,0],disc(.034,.031),14)),YE,'chest',{mr:paint});raw('stickrod',both(lathe([.18,.866,.175],[0,1,.06],[[0,.016],[.02,.0105],[.08,.0105]],10)),BK,'chest',{mr:rub});
raw('knobs',both(lathe([.18,.932,.18],[0,1,.06],[[0,0],[.003,.012],[.012,.02],[.022,.021],[.032,.016],[.039,.007],[.04,0]],14)),'#ff3f38','chest',{mr:[.1,.2]});
/* ---------- the arms ---------- */
for(const[n,m]of[['L',1],['R',-1]]){const X=x=>x*m;Object.assign(B,{['ua'+n]:['chest',[X(SX),sy,sz]],['fa'+n]:['ua'+n,[X(EX),sy,sz]],['ha'+n]:['fa'+n,[X(WX),sy,sz]],['pc'+n]:['ua'+n,[X(SX+.05),sy,sz-.15]],['pr'+n]:['fa'+n,[X(EX-.05),sy,sz-.2]]});
 for(let k=0;k<3;k++){const a=k/3*6.2832+1.5708;B['j'+k+n]=['ha'+n,[X(WX+.075),sy+Math.sin(a)*.1,sz+Math.cos(a)*.1]]}}
const arm=(n,f,b,c,bn,x)=>{for(const[q,m]of[['L',1],['R',-1]])add(n+q,m>0?f:p=>f([-p[0],p[1],p[2]]),m>0?b:[[-b[1][0],b[0][1],b[0][2]],[-b[0][0],b[1][1],b[1][2]]],typeof c==='function'?p=>c([Math.abs(p[0]),p[1],p[2]]):c,bn+q,x)};
const arw=(n,m,c,bn,x)=>{raw(n+'L',m,c,bn+'L',x);raw(n+'R',flip(m),c,bn+'R',x)};
const Y=(a,b,c)=>[a,sy+b,sz+c],XX=[1,0,0],UP=[0,1,0];// a point on the arm: along, up, forward
// upper beam: a drilled box girder
arm('beam',sub(u(box(Y((SX+EX)/2,0,0),[.17,.062,.075],.018),box(Y(SX+.05,0,-.13),[.03,.1,.035],.012)),u(...[0,1].map(k=>cyl(Y(SX+.185+k*.1,0,0),.034,.2,1))),.004),[[SX+.02,sy-.12,sz-.18],[EX-.0,sy+.12,sz+.12]],PU,'ua',{h:.0115,mr:[.4,.38]});
arw('elbow',lathe(Y(EX,-.084,0),UP,disc(.168,.094,.012),26),PU,'ua',{mr:[.4,.38]});
// forearm: a barrel that widens to the wrist, held in a fork at the elbow
const bar=x=>.135+.047*Math.min(1,Math.max(0,(x-EX-.12)/.26)),x0=EX+.1,x1=WX-.05,O=Y(0,0,0),B1=WX-.245,B2=WX-.12;
arw('bback',lathe(O,XX,[[x0,0],[x0,.105],[x0+.008,.118],[x0+.022,.124],[x0+.026,.13]],34),SD,'fa',{mr:steel});
arw('barrel',lathe(O,XX,[[x0+.026,.133],[x0+.034,bar(x0)+.004],[EX+.18,bar(EX+.18)],[EX+.27,bar(EX+.27)],[EX+.34,bar(EX+.34)],[B1-.01,.182],[B1-.008,.188],[B1,.188]],40),OR,'fa',{mr:paint});
arw('bfront',lathe(O,XX,[[B2,.188],[B2+.008,.188],[B2+.01,.182],[x1-.036,.182]],40),OD,'fa',{mr:paint});
arw('brim',lathe(O,XX,[[x1-.036,.182],[x1-.034,.191],[x1-.004,.191],[x1+.004,.184],[x1+.004,.12],[x1-.006,.112]],40),ST,'fa',{mr:steel});
arw('bore',lathe(O,XX,[[x1-.006,.112],[x1-.05,.11],[x1-.05,.05]],24),BK,'fa',{mr:rub});
for(const w of[0,1]){const ms=[];for(let k=0;k<7;k++){const V=[],N=[],I=[],W=6.28319/14;for(let a=0;a<=4;a++)for(let q=0;q<=4;q++){const x=B1+(B2-B1)*q/4,g=(k*2+w+a/4)*W+(x-B1)*6.2,r=.184;V.push(Y(x,Math.sin(g)*r,Math.cos(g)*r));N.push([0,Math.sin(g),Math.cos(g)])}for(let a=0;a<4;a++)for(let q=0;q<4;q++){const e=a*5+q;I.push(e,e+1,e+5,e+1,e+6,e+5)}ms.push(orient({V,N,I}))}arw('stripe'+w,join(...ms),w?BK:YE,'fa',{mr:paint})}
const around=(n,ph,f)=>join(...[...Array(n)].map((_,k)=>{const g=k/n*6.2832+ph,c=Math.cos(g),s=Math.sin(g);return f(s,c)}));
arw('rivets',join(around(10,.1,(s,c)=>bolt(Y(B1-.03,s*.181,c*.181),[0,s,c],.0135)),around(10,.4,(s,c)=>bolt(Y(x1-.055,s*.181,c*.181),[0,s,c],.0135))),ST,'fa',{mr:steel});
// a raised cowl with three vents along the outside of each forearm
arm('cowl',sub(sis(.012,p=>Math.hypot(p[1]-sy,p[2]-sz)-bar(p[0])-.017,p=>Math.abs(p[2]-sz)-.075,p=>sy+.05-p[1],p=>Math.abs(p[0]-EX-.24)-.085),u(...[0,1,2].map(k=>box(Y(EX+.19+k*.05,.2,0),[.011,.045,.05],.008))),.003),[[EX+.13,sy+.09,sz-.1],[EX+.35,sy+.22,sz+.1]],p=>Math.hypot(p[1]-sy,p[2]-sz)<bar(p[0])+.008?BK:PU,'fa',{h:.0085,mr:[.4,.38]});
arm('fork',u(...[1,-1].map(k=>u(box(Y(EX+.07,k*.102,-.0),[.11,.017,.075],.012),box(Y(EX-.01,k*.125,-.125),[.05,.018,.1],.012)))),[[EX-.08,sy-.17,sz-.25],[EX+.2,sy+.17,sz+.1]],DK,'fa',{h:.0115,mr:steel});
arw('forkhub',join(...[1,-1].map(k=>lathe(Y(EX,k*.09,0),[0,k,0],[[0,.075],[.036,.075],[.044,.068],[.044,.036]],22)),lathe(Y(EX-.05,-.15,-.2),UP,disc(.3,.018,.004),12)),ST,'fa',{mr:steel});
arw('forkcap',join(...[1,-1].map(k=>lathe(Y(EX,k*.09,0),[0,k,0],[[.044,.036],[.05,.036],[.056,.024],[.057,0]],18))),CY,'fa',{mr:[.1,.1,.5],ao:1});
// rams beside the elbow: a yellow cylinder on the beam, a chrome rod on the fork
const K2=[1,-1];
arw('ramc',join(...K2.map(k=>lathe(Y(SX+.075,k*.118,-.15),XX,[[0,0],[0,.024],[.006,.031],[.215,.031]],16))),YE,'pc',{mr:paint});
arw('ramg',join(...K2.map(k=>lathe(Y(SX+.075,k*.118,-.15),XX,[[.215,.031],[.215,.036],[.245,.036],[.25,.03],[.25,.017]],16)),...K2.map(k=>lathe(Y(SX+.05,k*.118-.018,-.15),UP,disc(.036,.034,.005),16)),lathe(Y(SX+.05,-.14,-.15),UP,disc(.28,.016,.003),10)),SD,'pc',{mr:steel});
arw('ramr',join(...K2.map(k=>lathe(Y(EX-.35,k*.118,-.2),XX,disc(.3,.0165,.003),12))),'#dfe8f4','pr',{mr:chrome});arw('rame',join(...K2.map(k=>lathe(Y(EX-.05,k*.118-.016,-.2),UP,disc(.032,.031,.005),14))),DK,'pr',{mr:steel});
// the hand: a chrome shaft that lives inside the barrel, a collar, a knuckle block, a glowing palm
arw('shaft',lathe(O,XX,[[WX-.5,0],[WX-.5,.062],[WX-.494,.068],[WX-.03,.068]],26),'#dfe8f4','ha',{mr:chrome});
arw('collar',lathe(O,XX,[[WX-.03,.068],[WX-.03,.09],[WX-.022,.1],[WX+.02,.1],[WX+.028,.09],[WX+.028,.07]],28),SD,'ha',{mr:steel});
arm('hub',u(cyl(Y(WX+.055,0,0),.088,.045,0,.012),...[0,1,2].map(k=>rot(box(Y(WX+.07,.1,0),[.034,.04,.055],.012),Y(WX+.07,0,0),[k*120,0,0]))),[[WX-.0,sy-.16,sz-.16],[WX+.12,sy+.16,sz+.16]],DK,'ha',{h:.0125,mr:steel});
arw('palmr',lathe(O,XX,[[WX+.095,.068],[WX+.112,.068],[WX+.116,.062],[WX+.112,.052]],22),ST,'ha',{mr:steel});arw('palm',lathe(O,XX,[[WX+.108,.054],[WX+.118,.034],[WX+.12,0]],20),(p,n)=>Math.abs(n[0])>.985?'#e8fdff':CY,'ha',{mr:[.1,.1,.8],ao:1});
// three hooked jaws; shut, they make a fist
for(let k=0;k<3;k++){const C0=Y(WX,0,0),w=f=>rot(sc(f,C0,[1,1,1.8]),C0,[-k*120,0,0]),loc=p=>{const a=k*2.0944,y=p[1]-sy,z=p[2]-sz;return[p[0]-WX,Math.cos(a)*y-Math.sin(a)*z]};
 const base=su(.02,cap(Y(WX+.075,.1,0),Y(WX+.15,.158,0),.037,.04),cap(Y(WX+.15,.158,0),Y(WX+.255,.125,0),.04,.034),cap(Y(WX+.255,.125,0),Y(WX+.305,.045,0),.034,.02));
 const cut=(a,b)=>p=>{const x=p[0]-WX;return Math.max(a-x,x-b)},bx=[[WX,sy-.24,sz-.24],[WX+.36,sy+.24,sz+.24]];
 arm('jaw'+k,w(base),bx,p=>loc(p)[0]>.235?BK:ST,'j'+k,{h:.0125,mr:steel});
 // an orange guard over the knuckle, with a dark tread on the fingertip
 arm('guard'+k,w(sis(.006,off(base,.012),p=>-off(base,-.012)(p),cut(.125,.232),p=>sy+.12-p[1])),bx,OR,'j'+k,{h:.0098,mr:paint});
 arw('jpin'+k,(()=>{const a=k*2.0944,c=Math.cos(a),s=Math.sin(a);const r=q=>[q[0],sy+c*(q[1]-sy)+s*(q[2]-sz),sz-s*(q[1]-sy)+c*(q[2]-sz)];return lathe(r(Y(WX+.075,.1,-.082)),[0,s,c],disc(.164,.025,.006),14)})(),ST,'j'+k,{mr:steel});
}
const D=H.decals.map(d=>Object.assign({},d,{f:p=>d.f(p.map(v=>v/Z))*Z,c:m3(d.c),s:d.s.map(v=>v*Z)}));
require('./bake')('rho',{bones:B,skin:K,parts:P,decals:D,pts:{hc:m3(hc)}});
