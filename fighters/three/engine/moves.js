/* Poses, clips and the sampler. A clip is a list of keys: t seconds, p a pose (missing parts come from the stance), and where the
   body goes: x forward metres, y height, rx pitch, ry spin. Hands with a 4th number are placed from the ground, the rest from
   the chest. Fighters with their own body plan may use any keys they like: numbers and arrays are blended by name. */
const MOVES=(()=>{
const base={hip:[0,0,0],hr:[0,0,0],sp:[0,0,0],ch:[0,0,0],hd:[0,0,0],hL:[.2,-.3,.2],hR:[-.2,-.3,.2],eL:[.6,-1,-.4],eR:[-.6,-1,-.4],wL:[0,0,0],wR:[0,0,0],fL:[.1,0,.2,0,5],fR:[-.12,0,-.2,10,-35],kL:[.15,0,1],kR:[-.45,0,1],wg:.3,x:0,y:0,rx:0,ry:0};
const mk=(b,o)=>Object.assign({},b,o);
// the reactions every fighter needs, built from a stance o(changes); H is the height of the hips. Any of them can be replaced.
function common(o,H=.95){const L=.17-H,arms=(y,z)=>({hL:[.42,y,z],hR:[-.42,y,z]});return{
 hit:[{t:0,p:o(Object.assign(arms(.08,.26),{hr:[-14,-46,0],sp:[-12,0,0],ch:[-18,-10,8],hd:[-24,30,14],hip:[0,-.1,-.14],fL:[.1,.05,.3,-14,4]})),x:-.16,f:'hurt'},{t:.16,p:o(Object.assign(arms(-.05,.18),{hr:[-10,-46,0],sp:[-8,0,0],ch:[-14,-6,6],hd:[-18,30,10],hip:[0,-.16,-.16]})),x:-.34,f:'hurt'},{t:.5,p:o({}),x:-.2},{t:.7,p:o({}),x:0}],
 fly:[{t:0,p:o(Object.assign(arms(.2,.36),{hr:[-20,-30,0],sp:[-20,0,0],ch:[-24,0,0],hd:[-30,0,0],hip:[0,0,0],fL:[.1,.3,.5,-20,0],fR:[-.12,.2,.45,-20,0]})),f:'hurt'},{t:.3,p:o(Object.assign(arms(.3,.1),{hr:[0,-20,0],sp:[-16,0,0],ch:[-22,0,0],hd:[-20,0,0],hip:[0,0,0],fL:[.12,.15,.35,10,0],fR:[-.14,.25,.4,0,0]})),y:.75,x:-.9,rx:-62,e:'out',f:'hurt'},{t:.58,p:o(Object.assign(arms(.2,0),{hr:[0,-16,0],hd:[-10,0,0],hip:[0,0,0],fL:[.13,.05,.1,30,0],fR:[-.15,.12,.2,20,0]})),y:L+.06,x:-1.6,rx:-88,e:'in',f:'hurt'},{t:.7,p:o(Object.assign(arms(.1,.1),{hr:[0,-16,0],hd:[10,0,0],hip:[0,0,0],fL:[.13,.12,.3,30,0],fR:[-.15,.2,.3,20,0]})),y:L+.22,x:-1.8,rx:-84,f:'hurt'},{t:.84,p:o(Object.assign(arms(.02,-.05),{hr:[0,-16,0],hip:[0,0,0],fL:[.13,.02,.08,40,0],fR:[-.15,.06,.12,30,0]})),y:L,x:-1.95,rx:-89,e:'in',f:'hurt'}],
 up:[{t:0,p:o(Object.assign(arms(.02,-.05),{hip:[0,0,0],fL:[.13,.02,.08,40,0],fR:[-.15,.06,.12,30,0]})),y:L,rx:-89,f:'hurt'},{t:.38,p:o(Object.assign(arms(-.4,.15),{hip:[0,-.45,-.05],hr:[30,-30,0],ch:[20,0,0],fL:[.12,0,.25,0,0],fR:[-.16,.05,-.2,30,-30]})),y:0,rx:0,f:'hurt'},{t:.8,p:o({})}],
 block:[{t:0,p:o({hL:[.06,.02,.3],hR:[-.06,.08,.26],hip:[0,-.22,-.1],ch:[12,0,0],hd:[-4,20,0]})},{t:.4,p:o({})}]}}
// ---- sampling ----
const EZ={io:u=>u*u*(3-2*u),in:u=>u*u,out:u=>1-(1-u)*(1-u),lin:u=>u},G=['x','y','rx','ry'],hand=k=>k==='hL'||k==='hR';
const L=(a,b,u)=>a.map((v,i)=>v+((b[i]||0)-v)*u),val=(q,k)=>q[k]!=null?q[k]:q.p[k]||0;
function sample(c,t){let i=0;while(i<c.length-2&&t>=c[i+1].t)i++;const a=c[i],b=c[Math.min(c.length-1,i+1)],u=b===a?1:EZ[b.e||'io'](Math.max(0,Math.min(1,(t-a.t)/(b.t-a.t))));const o={};
 for(const k in a.p){const v=a.p[k],w=b.p[k];if(hand(k)&&Array.isArray(v))o[k]=[v,w,u];else if(Array.isArray(v))o[k]=L(v,w,u);else if(typeof v==='number')o[k]=v+(w-v)*u;else o[k]=u>.5?w:v}
 for(const k of G)o[k]=val(a,k)+(val(b,k)-val(a,k))*u;o.f=(u>.5?b.f:a.f)||'calm';return o}
const flat=h=>h[2]>.5?h[1]:h[0];
function blend(a,b,u){const o={f:b.f};for(const k in b){if(k==='f')continue;const v=a[k],w=b[k];if(v==null)o[k]=w;else if(hand(k)&&Array.isArray(w)&&Array.isArray(w[0]))o[k]=[flat(v),flat(w),u];else if(Array.isArray(w))o[k]=L(v,w,u);else if(typeof w==='number')o[k]=v+(w-v)*u;else o[k]=w}return o}
// the fighter on the right is the mirror image, so both show their chest to the camera
const mx3=a=>[-a[0],a[1],a[2]].concat(a.slice(3)),mr3=a=>[a[0],-a[1],-a[2]],mf=a=>[-a[0],a[1],a[2],a[3],-a[4]],mh=h=>[mx3(h[0]),mx3(h[1]),h[2]];
function mirror(p){return Object.assign({},p,{hip:mx3(p.hip),hr:mr3(p.hr),sp:mr3(p.sp),ch:mr3(p.ch),hd:mr3(p.hd),hL:mh(p.hR),hR:mh(p.hL),eL:mx3(p.eR),eR:mx3(p.eL),wL:mr3(p.wR),wR:mr3(p.wL),fL:mf(p.fR),fR:mf(p.fL),kL:mx3(p.kR),kR:mx3(p.kL),ry:-p.ry})}
return{base,mk,common,sample,blend,mirror}})();
