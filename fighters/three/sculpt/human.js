const S=require('./sdf');const v=(a,b,t)=>a.map((c,i)=>c+(b[i]-c)*t),add=(a,b)=>a.map((c,i)=>c+b[i]);
// a body plan: joints, bones and muscle shapes, from a few measurements
module.exports=o=>{const H={};const q=Math.SQRT1_2;
 const hip=[o.hipX,o.hipY,0],knee=[o.hipX*1.12,o.kneeY,.012],ank=[o.hipX*1.16,o.ankY,-.02],sh=[o.shX,o.shY,-.012],el=add(sh,[o.ua*q,-o.ua*q,-.012]),wr=add(el,[o.fa*q,-o.fa*q,.02]);
 H.j={hip,knee,ank,sh,el,wr};const m=p=>[-p[0],p[1],p[2]];
 const cy=[0,o.pel,0],sp=[0,o.spine,-.005],ch=[0,o.chest,-.01],ne=[0,o.neck,-.018],hd=[0,o.head,-.006];
 H.bones={hips:[null,cy],spine:['hips',sp],chest:['spine',ch],neck:['chest',ne],head:['neck',hd]};
 H.skin={hips:[[-.05,o.pel-.02,0],[.05,o.pel-.02,0],.07],spine:[sp,ch,.09],chest:[ch,[0,o.neck-.03,-.01],.12],neck:[ne,hd,.05],head:[hd,add(hd,[0,.15,0]),.07]};
 for(const[s,f]of[['L',p=>p],['R',m]]){const toe=[ank[0]*1.05,.02,.13];
  Object.assign(H.bones,{['ua'+s]:['chest',f(sh)],['fa'+s]:['ua'+s,f(el)],['ha'+s]:['fa'+s,f(wr)],['th'+s]:['hips',f(hip)],['sh'+s]:['th'+s,f(knee)],['ft'+s]:['sh'+s,f(ank)]});
  Object.assign(H.skin,{['ua'+s]:[f(sh),f(el),.05],['fa'+s]:[f(el),f(wr),.04],['ha'+s]:[f(wr),f(add(wr,[.07,-.07,0])),.03],['th'+s]:[f(hip),f(knee),.075],['sh'+s]:[f(knee),f(ank),.05],['ft'+s]:[f(ank),f(toe),.04]})}
 const k=o.b,ak=o.ab||k; // build: 1 wiry .. 1.4 broad
 H.legs=S.mir(S.su(.05,S.cap(hip,v(hip,knee,.55),.083*k,.074*k),S.cap(v(hip,knee,.4),knee,.078*k,.052*k),S.cap(knee,v(knee,ank,.35),.051*k,.054*k),S.cap(v(knee,ank,.3),ank,.054*k,.034*k),S.ell(add(v(knee,ank,.28),[0,0,-.03]),[.045*k,.1,.042*k]),S.ell(add(knee,[0,.005,.03]),[.034*k,.042,.028*k])));
 H.pelvis=S.su(.08,S.ell([0,o.pel+.0,-.005],[o.hipW,.1,.095*k]),S.mir(S.sph([o.hipX*.75,o.pel-.045,-.045],.075*k)));
 H.belly=S.su(.07,S.ell([0,o.spine+.02,0],[o.waist,.13,.078*k]),S.ell([0,o.pel+.03,0],[o.hipW*.93,.09,.088*k]));
 H.torso=S.su(.075,H.belly,S.ell([0,o.chest+.06,-.012],[o.chestW,.145,.105*k]),S.mir(S.ell([o.chestW*.46,o.chest+.075,.052*k],[.078*k,.06,.052*k])),S.mir(S.cap([.03,o.neck-.01,-.03],add(sh,[-.02,.0,0]),.042*k,.05*ak)),S.mir(S.ell([o.chestW*.55,o.chest+.03,-.055],[.07*k,.12,.05*k])));
 H.arm=S.su(.035,S.ell(add(sh,[.012,-.012,0]),[.066*ak,.068*ak,.062*ak]),S.cap(sh,v(sh,el,.55),.05*ak,.05*ak),S.cap(v(sh,el,.45),el,.05*ak,.037*ak),S.ell(add(v(sh,el,.5),[.012,.012,.018]),[.045*ak,.05,.04*ak]));
 H.fore=S.su(.03,S.cap(el,v(el,wr,.35),.037*ak,.043*ak),S.cap(v(el,wr,.3),wr,.043*ak,.027*ak));
 H.arms=S.mir(S.su(.03,H.arm,H.fore));
 H.neck=S.su(.04,S.cap(add(ne,[0,-.05,-.01]),add(hd,[0,.03,-.004]),.052*k,.05*k),S.mir(S.cap([.02,o.neck-.045,.02],[.045,o.head+.005,-.015],.014,.016)));
 // a fist, thumb forward, in arm space (arm runs down -y), then swung onto the left arm and mirrored
 const g=o.hand||1,F=[];for(let i=0;i<4;i++){const z=(.031-.0205*i)*g,r=(.0125-(i===3?.0018:0))*g,y=i===3?.006:i===0?.002:0;F.push(S.su(.006,S.cap([.012*g,-.045*g,z],[.012*g,(-.088+y)*g,z],r*1.02),S.cap([.012*g,(-.088+y)*g,z],[-.03*g,(-.098+y)*g,z],r),S.cap([-.03*g,(-.098+y)*g,z],[-.034*g,(-.064+y)*g,z],r*.95)))}
 const palm=S.su(.02,S.box([.0,-.05*g,0],[.022*g,.04*g,.041*g],.018*g),S.cap([0,.01,0],[0,-.02*g,0],.027*g,.03*g)),th=S.su(.01,S.cap([-.004,-.03*g,.042*g],[-.026*g,-.066*g,.05*g],.0155*g,.0135*g),S.cap([-.026*g,-.066*g,.05*g],[-.046*g,-.084*g,.026*g],.0135*g,.012*g));
 const fist=S.su(.008,palm,S.u(...F),th),fr=S.rot(p=>fist(p),[0,0,0],[0,0,45]);H.fist=S.mir(p=>fr([p[0]-wr[0],p[1]-wr[1],p[2]-wr[2]]));
 H.onArm=f=>{const r=S.rot(f,[0,0,0],[0,0,45]);return S.mir(p=>r([p[0]-wr[0],p[1]-wr[1],p[2]-wr[2]]))}; // shape in wrist space, arm up +y
 // head: features in head space (centre of skull)
 const hc=H.hc=[0,o.head+.118*o.hs,.018],s=o.hs,A=f=>p=>f([(p[0]-hc[0])/s,(p[1]-hc[1])/s,(p[2]-hc[2])/s])*s;H.inHead=A;
 const fc=o.face||{},j=fc.jaw||1;
 H.skull=A(S.ell([0,.018,-.012],[.082,.1,.1]));
 H.face=A(S.sub(S.su(.022,S.su(.05,S.ell([0,.018,-.012],[.081,.099,.099]),S.ell([0,-.048,.022],[.056*j,.062,.062]),S.sph([0,-.098,.056],.017*j)),S.mir(S.ell([.047,-.028,.05],[.026,.026,.028])),S.mir(S.ell([.034,.026,.08],[.03,.0095,.016])),S.cap([0,.012,.086],[0,-.027,.1045],.0072,.0085*(fc.nose||1)),S.mir(S.sph([.0088*(fc.nose||1),-.031,.0965],.0072*(fc.nose||1))),S.ell([0,-.0585,.092],[.021,.0058,.0095]),S.ell([0,-.0695,.0885],[.0185,.007,.0095])),
   S.u(S.mir(S.ell([.0355,.001,.106],[.0265,.0195,.0175])),S.cap([-.021,-.0645,.106],[.021,-.0645,.106],.0022)),.012));
 H.ears=A(S.mir(S.sub(S.ell([.083,-.008,-.008],[.0125,.029,.019]),S.ell([.093,-.006,-.003],[.008,.019,.011]),.006)));
 H.eyes=A(S.mir(S.sph([.0345,.0005,.0685],.0245)));
 const fd=S.u(H.face,H.eyes);
 H.decals=[['eyeL',1],['eyeR',-1]].map(([n,x])=>({n,b:'head',f:fd,c:[x*.037*s,hc[1]+.0095*s,hc[2]+.16*s],s:[.07*s,.0665*s],nx:16,ny:14})).concat([{n:'mouth',b:'head',f:H.face,c:[0,hc[1]-.066*s,hc[2]+.16*s],s:[.07*s,.042*s],nx:16,ny:10}]);
 return H};
