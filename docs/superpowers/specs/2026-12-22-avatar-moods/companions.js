/* THROWAWAY SPIKE: three animal companions. Each has one node per layer (behind and in front of the avatar) and an update(t). */
const COMP=(()=>{
const K='#21122e',cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ez=x=>x<.5?2*x*x:1-(-2*x+2)**2/2,n=v=>v.toFixed(1);
const st=(w=2.4)=>` stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
// one pair of eyes in the avatar's mood; dx slides them when the head turns
function eyes(m,gap,y,s,glow='#FFE93B',shut=0){let o='';for(const d of[-1,1]){const x=d*gap;
 if(shut)o+=`<path d="M${n(x-s)} ${y} Q${n(x)} ${n(y+s*.9)} ${n(x+s)} ${y}" fill="none"${st(2)}/>`;
 else if(m==='fierce')o+=`<path d="M${n(x+d*s*1.35)} ${n(y-s*1.1)} L${n(x-d*s*1.05)} ${n(y+s*.1)} Q${n(x-d*s*.5)} ${n(y+s*1.1)} ${n(x+d*s*.4)} ${n(y+s*.9)} Q${n(x+d*s*1.3)} ${n(y+s*.5)} ${n(x+d*s*1.35)} ${n(y-s*1.1)} Z" fill="${glow}"${st(1.7)}/><ellipse cx="${n(x+d*s*.2)}" cy="${n(y+s*.15)}" rx="${n(s*.22)}" ry="${n(s*.7)}" fill="${K}"/><path d="M${n(x+d*s*1.6)} ${n(y-s*1.5)} L${n(x-d*s*1.2)} ${n(y)}"${st(2.6)}/>`;
 else if(m==='cute')o+=`<ellipse cx="${n(x)}" cy="${y}" rx="${n(s*1.12)}" ry="${n(s*1.3)}" fill="${K}"/><circle cx="${n(x-s*.3)}" cy="${n(y-s*.5)}" r="${n(s*.46)}" fill="#fff"/><circle cx="${n(x+s*.4)}" cy="${n(y+s*.5)}" r="${n(s*.22)}" fill="#fff"/>`;
 else o+=`<circle cx="${n(x)}" cy="${y}" r="${n(s*1.05)}" fill="#fff"${st(1.7)}/><circle cx="${n(x)}" cy="${n(y+s*.1)}" r="${n(s*.55)}" fill="${K}"/><circle cx="${n(x+s*.2)}" cy="${n(y-s*.2)}" r="${n(s*.2)}" fill="#fff"/>`}return o}
const blush=(m,x,y,r)=>m==='cute'?`<ellipse cx="${-x}" cy="${y}" rx="${r}" ry="${r*.7}" fill="#FF5C93" opacity=".55"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.7}" fill="#FF5C93" opacity=".55"/>`:'';
const defs=`<defs><filter id="cpf" x="-30%" y="-30%" width="160%" height="160%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="2" result="h"/><feDiffuseLighting in="h" surfaceScale="3.4" diffuseConstant="1.28" lighting-color="#fff" result="d"><feDistantLight azimuth="235" elevation="52"/></feDiffuseLighting><feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1=".82" k2=".2" result="m"/><feComposite in="m" in2="SourceAlpha" operator="in" result="p"/><feDropShadow in="p" dx="1" dy="2" stdDeviation="1.5" flood-color="#1a0f30" flood-opacity=".4"/></filter></defs>`;

/* 🐍 wraps: tail and coils circle the lower body, the neck rises behind it, the head looks over either shoulder */
function snake(m,lite){
 const C={g:'#3FBF62',d:'#1F7F49',l:'#A8F0A0',b:'#F6E59A'},W=m==='cute'?13.5:m==='fierce'?10.5:11.5,wide=m==='cute'?59:45,low=m==='cute'?49:35;
 let side=1,from=1,mv=-9,lunge=-9;
 const N=96;
 function pts(t){const a=[];for(let i=0;i<=N;i++){const k=i/N,th=-Math.PI/2-(1-k)*Math.PI*3.35,y=141-22*k,rx=low+(wide-low)*k+Math.sin(t*1.3+k*5)*1.1,z=Math.sin(th);
  a.push({x:60+rx*Math.cos(th),y:y+z*5.5+Math.sin(th*2-t*1.6)*1.1,z,w:W*cl(.24+k*2.6,0,1)})}return a}
 function strokes(run,s0,t){let o='',f='',h='';const seg=6;
  for(let i=0;i<run.length-1;i+=seg){const q=run.slice(i,i+seg+1),p='M'+q.map(v=>n(v.x)+' '+n(v.y)).join(' L'),w=q[q.length>>1].w;
   o+=`<path d="${p}" stroke="${K}" stroke-width="${n(w+4.6)}"/>`;f+=`<path d="${p}" stroke="${C.g}" stroke-width="${n(w)}"/>`;
   h+=`<path d="M${q.map(v=>n(v.x)+' '+n(v.y+v.w*.33)).join(' L')}" stroke="${C.d}" stroke-width="${n(w*.3)}" opacity=".55"/>`}
  let b='';for(let i=0;i<run.length-1;i++){const s=((s0+i)-t*2.2)%8;if((s+8)%8<1.7)b+=`<path d="M${n(run[i].x)} ${n(run[i].y)} L${n(run[i+1].x)} ${n(run[i+1].y)}" stroke="${m==='fierce'?'#12492f':C.b}" stroke-width="${n(run[i].w*.9)}" stroke-linecap="butt"/>`}
  let g='';for(let i=0;i<run.length-1;i+=seg){const q=run.slice(i,i+seg+1);g+=`<path d="M${q.map(v=>n(v.x)+' '+n(v.y-v.w*.27)).join(' L')}" stroke="#fff" stroke-width="${n(q[0].w*.17)}" opacity=".6"/>`}
  return `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${o}${f}${b}${h}${g}</g>`}
 function head(t,tn){const hood=m==='fierce'?`<path d="M-9 -8 C-30 -6 -27 22 -7 34 L7 34 C27 22 30 -6 9 -8 Z" fill="${C.g}"${st(2.8)}/><path d="M-7 2 C-19 4 -17 18 -5 26 L5 26 C17 18 19 4 7 2 Z" fill="${C.b}" opacity=".9"/><path d="M-10 9 L10 9 M-10 15 L10 15 M-7 21 L7 21" stroke="${C.d}" stroke-width="1.6" opacity=".6"/>`:'';
  const fl=(t%2.6)<.55?Math.abs(Math.sin(t%2.6*17)):0,r=m==='cute'?[16,13.5]:[13.5,11.5];
  const mouth=m==='fierce'?`<path d="M-8.5 3.5 Q0 1 8.5 3.5 Q8 13.5 0 13.5 Q-8 13.5 -8.5 3.5Z" fill="#5a0a22"${st(1.8)}/><path d="M-6.4 3.4 L-5 10 L-3.2 3 Z M6.4 3.4 L5 10 L3.2 3 Z" fill="#fff"/>`:m==='cute'?`<path d="M-4 5.5 Q-2 8 0 6 Q2 8 4 5.5" fill="none"${st(1.9)}/>`:`<path d="M-7 4 Q0 10 7 4" fill="none"${st(2)}/>`;
  return `${hood}<g transform="translate(0 ${m==='fierce'?11:7}) scale(1 ${n(fl*10)/10})"><path d="M0 0 V8 M0 8 L-3 12 M0 8 L3 12" fill="none" stroke="#FF3B5C" stroke-width="2" stroke-linecap="round"/></g>
   <ellipse rx="${r[0]}" ry="${r[1]}" fill="${C.g}"${st(2.8)}/><ellipse cy="${r[1]*.45}" rx="${r[0]*.74}" ry="${r[1]*.48}" fill="${C.b}" opacity=".75"/><ellipse cx="${-r[0]*.4}" cy="${-r[1]*.62}" rx="4" ry="1.9" transform="rotate(-20)" fill="#fff" opacity=".7"/>
   <g transform="translate(${n(tn*2.4)} 0)">${blush(m,10.5,3,3.4)}${eyes(m,m==='cute'?6.6:6,-2.6,m==='cute'?4.3:3.7,'#FFE93B',t%4.3<.13&&m!=='fierce')}<path d="M-1.6 2.2 v.1 M1.6 2.2 v.1"${st(1.5)}/>${mouth}</g>`}
 return{go(t){if(t-mv<1.9)return;from=side;side=-side;mv=t},join(t){lunge=t},
  draw(t){const P=pts(t),cum=0;let back='',front='',i=0;
   while(i<P.length-1){const f=P[i].z>=0;let j=i;while(j<P.length&&(P[j].z>=0)===f)j++;const s=strokes(P.slice(Math.max(0,i-1),Math.min(P.length,j+1)),i,t);if(f)front+=s;else back+=s;i=j}
   const k=ez(cl((t-mv)/1.8)),u=from+(side-from)*k,a=Math.abs(u),lg=cl(1-(t-lunge)/.5)*Math.sin(cl((t-lunge)/.5)*Math.PI)*2;
   const hx=60+u*(m==='cute'?68:63)+Math.sin(t*1.1)*1.8,hy=62+(1-a)*38+Math.sin(t*1.7)*1.6-lg*4,sg=u<0?-1:1,E=P[N],ne=[];
   for(let q=0;q<=18;q++){const v=q/18,b0=(1-v)**3,b1=3*v*(1-v)**2,b2=3*v*v*(1-v),b3=v**3;ne.push({x:b0*E.x+b1*(60+u*46)+b2*(hx+sg*9*a)+b3*hx,y:b0*E.y+b1*(E.y+2)+b2*(hy+40)+b3*(hy+7),w:W})}
   back+=strokes(ne,N,t);const H=`<g transform="translate(${n(hx)} ${n(hy)}) rotate(${n(sg*-6+Math.sin(t*1.3)*5)}) scale(${n((1+lg*.16)*10)/10})">${head(t,-sg)}</g>`;
   return a>.72?[back,front+H]:[back+H,front]}}}

/* 🦉 perches: sits on a shoulder, turns its head, and flies round to the other side */
function owl(m,lite){
 const C={b:'#8E5A3A',d:'#5F3823',l:'#F4DFBF',w:'#A56C45'},F=lite?'':' filter="url(#cpf)"',px=m==='cute'?49:45,py=m==='cute'?63:58;let side=1,from=1,mv=-9,jn=-9;const D=1.7;
 return{go(t){if(t-mv<D)return;from=side;side=-side;mv=t},join(t){jn=t},
  draw(t){const q=cl((t-mv)/D),fly=q<1,k=ez(q),u=from+(side-from)*k,j=cl((t-jn)/.7),hop=j<1?Math.sin(j*Math.PI):0;
   const x=60+u*px,y=py-(fly?Math.sin(q*Math.PI)*54:0)-hop*9,lean=fly?(side-from)*7*Math.sin(q*Math.PI):u*9;
   const fl=fly||hop?Math.sin(t*26):0,open=fly?1:hop?.9:0,rf=!fly&&t%7>6.2?Math.sin(t*40)*4:0;
   const c=t%6.4,turn=fly?0:c<2?0:c<2.5?(c-2)*2:c<3.8?1:c<4.3?1-(c-3.8)*2:c<5?-(c-4.3)*1.4:-(1-cl((c-5)/.6)),bl=t%3.7<.13;
   const wing=d=>`<g transform="translate(${d*11} -23) rotate(${n(d*-(open*(62+fl*46)+rf))})"><path d="M0 -4 Q${d*(7+open*7)} 4 ${d*(5+open*3)} ${20+open*7} Q${d*1} ${19+open*5} ${d*-3} ${13} Q${d*-4} 3 0 -4 Z" fill="${C.d}"${st(2.3)}/><path d="M${d*2} 6 Q${d*5} 10 ${d*3} 15" fill="none" stroke="${C.w}" stroke-width="2" stroke-linecap="round"/></g>`;
   const hs=m==='cute'?1.16:1,tuft=m==='fierce'?`<path d="M-13 -5 L-19 -21 L-4 -12 Z M13 -5 L19 -21 L4 -12 Z" fill="${C.d}"${st(2.3)}/>`:`<path d="M-12 -6 L-13 -16 L-4 -11 Z M12 -6 L13 -16 L4 -11 Z" fill="${C.d}"${st(2.3)}/>`;
   const s=`<g transform="translate(${n(x)} ${n(y)}) rotate(${n(lean)}) scale(${n(100*(1+(fly?0:Math.sin(t*2)*.012)))/100} 1)"${F}>
    <path d="M-5 -6 L-7 3 L0 -3 L7 3 L5 -6 Z" fill="${C.d}"${st(2)}/>
    <ellipse cy="-17" rx="14.5" ry="17" fill="${C.b}"${st(2.6)}/><path d="M0 -29 C10 -29 11 -12 9 -7 Q0 -.5 -9 -7 C-11 -12 -10 -29 0 -29Z" fill="${C.l}"/><path d="M-6 -16 l2.6 2.6 2.6 -2.6 M1 -16 l2.6 2.6 2.6 -2.6 M-3 -10 l2.6 2.6 2.6 -2.6" fill="none" stroke="${C.w}" stroke-width="1.8" stroke-linecap="round"/>
    ${wing(-1)}${wing(1)}<path d="M-6 -1 v3 M-3 -1 v3.5 M3 -1 v3.5 M6 -1 v3"${st(3)} style="stroke:#F5A623"/>
    <g transform="translate(0 -34) scale(${hs}) rotate(${n(turn*7)})">${tuft}<ellipse rx="15.5" ry="12.5" fill="${C.b}"${st(2.6)}/><g transform="translate(${n(turn*5)} 0)"><path d="M0 -6 C4 -12 13 -9 13 0 C13 8 5 10 0 7 C-5 10 -13 8 -13 0 C-13 -9 -4 -12 0 -6Z" fill="${C.l}"/>${blush(m,10,5,2.8)}${eyes(m,5.9,0,m==='cute'?4.2:4,'#FFB01F',bl&&m!=='fierce')}<path d="M-2.6 2.5 L2.6 2.5 L0 8 Z" fill="#F5A623"${st(1.6)}/></g></g></g>`;
   return['',s]}}}

/* 🦊 prowls: trots round the feet, sits down, curls up for a nap, sets off again */
function fox(m,lite){
 const C={b:'#F58A2C',d:'#C65A17',l:'#FFF3DF',s:'#4A2A24'},F=lite?'':' filter="url(#cpf)"',S=m==='cute'?1.08:1;let state='sit',t0=0,ph0=.45,jn=-9;
 const head=(x,y,shut,r=0)=>`<g transform="translate(${n(x)} ${n(y)}) rotate(${n(r)}) scale(${m==='cute'?1.14:1})"><path d="M-10 -5 L-13 -19 L-2 -10 Z M10 -5 L13 -19 L2 -10 Z" fill="${C.b}"${st(2.3)}/><path d="M-11.6 -13 L-13 -19 L-8 -15.6 Z M11.6 -13 L13 -19 L8 -15.6 Z" fill="${C.s}"/>
  <path d="M0 -11 C9 -11 14 -5 14.5 1 Q9 5 6 9 Q0 13 -6 9 Q-9 5 -14.5 1 C-14 -5 -9 -11 0 -11Z" fill="${C.b}"${st(2.5)}/><path d="M-13.4 1.4 Q-6 -1 -2 4 Q0 5 2 4 Q6 -1 13.4 1.4 Q9 5 6 9 Q0 12 -6 9 Q-9 5 -13.4 1.4Z" fill="${C.l}"/>
  ${blush(m,8.6,3.6,2.6)}${eyes(m,5.6,-2,m==='cute'?3.4:2.9,'#FFF06A',shut)}<ellipse cy="4.4" rx="2.4" ry="1.8" fill="${K}"/>${m==='fierce'&&!shut?`<path d="M-5 7 Q0 9 5 7 L3.4 9.6 L2 8 L0 9.8 L-2 8 L-3.4 9.6Z" fill="#fff"${st(1)}/>`:`<path d="M-2.6 7 Q-1.2 8.6 0 7.2 Q1.2 8.6 2.6 7" fill="none"${st(1.4)}/>`}</g>`;
 const tail=(x,y,r,s=1)=>`<g transform="translate(${n(x)} ${n(y)}) rotate(${n(r)}) scale(${s})"><path d="M0 3 C-10 8 -24 6 -27 -6 C-27 -13 -20 -13 -15 -9 C-9 -5 -4 -6 0 -4Z" fill="${C.b}"${st(2.4)}/><path d="M-27 -6 C-27 -13 -20 -13 -15 -9 Q-18 -6 -18 -1 Q-24 0 -27 -6Z" fill="${C.l}"/></g>`;
 function set(s,t){state=s;t0=t}
 return{go(t){if(state==='walk')return;if(state==='sit')ph0=.45;set(state==='curl'?'sit':'walk',t)},nap(t){if(state==='sit')set('curl',t)},join(t){if(state==='curl')set('sit',t);jn=t},
  draw(t){let g='',z=1,x,y,sx=1,sc=1;const j=cl((t-jn)/.6),hop=j<1?Math.sin(j*Math.PI)*15:0,bl=t%3.3<.13,pop=1-cl((t-t0)/.25),spr=1+pop*.14;
   if(state==='walk'){const ph=ph0+(t-t0)*1.25;if(ph>=ph0+Math.PI*2){set('sit',t)}
    const c=Math.cos(ph),s=Math.sin(ph);x=60+67*c;y=156+s*9;z=s;sc=.94+s*.1;sx=cl(-s*7,-1,1);if(Math.abs(sx)<.45)sx=sx<0?-.45:.45;
    const w=t*11,leg=(lx,p,f)=>`<path d="M${lx} -9 L${n(lx+Math.sin(w+p)*5)} ${n(-1-Math.max(0,Math.cos(w+p))*3)}" stroke="${K}" stroke-width="8" stroke-linecap="round"/><path d="M${lx} -9 L${n(lx+Math.sin(w+p)*5)} ${n(-1-Math.max(0,Math.cos(w+p))*3)}" stroke="${f}" stroke-width="4" stroke-linecap="round"/>`;
    g=`<g transform="translate(0 ${n(-Math.abs(Math.sin(w))*1.8)})">${tail(-13,-15,Math.sin(t*6)*9)}${leg(-9,2,C.d)}${leg(8,5,C.d)}<path d="M-16 -13 C-16 -23 -6 -23 2 -22 C12 -22 16 -18 15 -12 C14 -5 6 -6 0 -6 C-8 -5 -16 -5 -16 -13Z" fill="${C.b}"${st(2.5)}/>${leg(-11,5,C.s)}${leg(10,2,C.s)}</g>${head(17*(m==='cute'?1.05:1),-24-Math.abs(Math.sin(w))*1.2,bl)}`}
   else{x=60+67*Math.cos(ph0);y=156+9*Math.sin(ph0);sc=.98;
    if(state==='sit'){g=`${tail(5,-4,192+Math.sin(t*2.4)*12,1)}<path d="M0 -26 C10 -26 14 -8 13 -2 Q0 3 -13 -2 C-14 -8 -10 -26 0 -26Z" fill="${C.b}"${st(2.5)}/><path d="M0 -25 C6 -25 7 -12 0 -9 C-7 -12 -6 -25 0 -25Z" fill="${C.l}"/><path d="M-5 -12 V0 M5 -12 V0" stroke="${K}" stroke-width="8" stroke-linecap="round"/><path d="M-5 -12 V0 M5 -12 V0" stroke="${C.s}" stroke-width="4" stroke-linecap="round"/>${head(0,-31,bl,Math.sin(t*.9)*7)}`}
    else{const b=Math.sin(t*1.8)*.7;g=`<ellipse cy="${n(-9-b*.5)}" rx="21" ry="${n(11+b)}" fill="${C.b}"${st(2.5)}/>${head(-9,-9,1,-14)}<g transform="translate(20 0) scale(1 .85)">${tail(0,-4,6,1.12)}</g>${[0,1].map(i=>{const q=(t*.5+i*.5)%1;return`<text x="${n(4+q*12)}" y="${n(-24-q*16)}" font-size="${n(7+q*5)}" font-weight="900" font-family="Nunito,sans-serif" fill="#fff" stroke="${K}" stroke-width="2" paint-order="stroke" opacity="${n((1-q)*10)/10}">z</text>`}).join('')}`}}
   const s=`<ellipse cx="${n(x)}" cy="${n(y+1)}" rx="${n(20*sc)}" ry="4" fill="#0a0618" opacity=".3"/><g${F}><g transform="translate(${n(x)} ${n(y-hop)}) scale(${(sx*sc*S*spr).toFixed(3)} ${(sc*S/spr).toFixed(3)})">${g}</g></g>`;
   return z<0?[s,'']:['',s]}}}

const KIND={snake,owl,fox};
// an avatar with its companion: the two layers go behind and in front of the avatar's own drawing
function make(look,kind,mood,o={}){const A=SFA_AVATAR,c=KIND[kind](mood,o.lite);let s=A.svg3(look,{size:o.size||300,vibe:mood,lite:o.lite,label:(o.label||'Avatar')+' with '+kind+' companion'});
 const w=o.size||300;s=s.replace('viewBox="-20 -24 160 184"','viewBox="-42 -46 204 222"').replace(/width="[\d.]+" height="[\d.]+"/,`width="${w}" height="${Math.round(w*222/204)}"`).replace('</defs>','</defs>'+(o.lite?'':defs));
 const p=c.draw(o.t||0),i=s.indexOf('<g class="vb">'),e=s.lastIndexOf('</svg>');s=s.slice(0,i)+'<g class="cb">'+p[0]+'</g>'+s.slice(i,e)+'<g class="cf">'+p[1]+'</g></svg>';
 return{html:s,c}}
return{make}})();
