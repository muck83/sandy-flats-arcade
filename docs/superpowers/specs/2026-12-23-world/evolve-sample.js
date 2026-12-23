/* THROWAWAY SPIKE: a hat and a companion that grow. stage 0 plain, 1 glowing, 2 evolved. v: mood 0 classic, 1 fierce, 2 cute. */
const EVO=(()=>{
const n=x=>Math.round(x*10)/10,K='#21122e';
const PAL=[{halo:'#FFD23F',soft:'#FFF0A8'},{halo:'#FF6A1F',soft:'#FFC83B'},{halo:'#FF8FCB',soft:'#FFE3F4'}];
// the outline of any drawing, thicker and in one colour: a glow that fits every hat and animal, with no filter
function halo(s,c,w,o){s=s.replace(/ (id|filter|clip-path|class|style|data-z)="[^"]*"/g,'').replace(/ opacity="[^"]*"/g,'').replace(/ fill="(?!none)[^"]*"/g,` fill="${c}"`).replace(/ stroke="[^"]*"/g,` stroke="${c}"`).replace(/ stroke-width="([\d.]+)"/g,(m,x)=>` stroke-width="${n(+x+w)}"`);
 return `<g opacity="${o}">${s}</g>`}
const heart=(x,y,r,c)=>`<path d="M${n(x)} ${n(y+r)} C${n(x-r*1.7)} ${n(y-r*.2)} ${n(x-r*.8)} ${n(y-r*1.3)} ${n(x)} ${n(y-r*.4)} C${n(x+r*.8)} ${n(y-r*1.3)} ${n(x+r*1.7)} ${n(y-r*.2)} ${n(x)} ${n(y+r)}Z" fill="${c}" stroke="${K}" stroke-width="1.3" stroke-linejoin="round"/>`;
const star=(x,y,r,c,w=1.1)=>{let d='';for(let i=0;i<8;i++){const a=i*Math.PI/4-Math.PI/2,q=i%2?r*.36:r;d+=(i?'L':'M')+n(x+Math.cos(a)*q)+' '+n(y+Math.sin(a)*q)}return `<path d="${d}Z" fill="${c}" stroke="${K}" stroke-width="${w}" stroke-linejoin="round"/>`};
// what burns, shines or puffs up behind an evolved thing that fills the box (cx, cy, w, h)
function flames(b,t,k=1){const f=(grow,c,st)=>{const N=7,W=b.w*.62*grow+7*grow*k,base=b.cy+b.h*.42;let d=`M${n(b.cx-W)} ${n(base)}`;for(let i=0;i<N;i++){const u=(i+.5)/N*2-1,x=b.cx+u*W*1.05,hi=(b.cy-b.h/2)-(17*k*(1-Math.abs(u)**1.6)+3*k+Math.sin(t*9+i*2.1)*3*k)*grow+(1-grow)*b.h*.5+Math.abs(u)**2*b.h*.55,nx=b.cx+((i+1)/N*2-1)*W,vy=hi+b.h*.16+9*k*grow;
  d+=` Q${n(x-W/N*1.1)} ${n(hi+13*k)} ${n(x+Math.sin(t*7+i)*2*k)} ${n(hi)} Q${n(x+W/N*.9)} ${n(hi+12*k)} ${n(nx)} ${n(i<N-1?Math.min(vy,base):base)}`}
  return `<path d="${d} Q${n(b.cx)} ${n(base+8*k)} ${n(b.cx-W)} ${n(base)}Z" fill="${c}"${st?` stroke="${K}" stroke-width="2.4" stroke-linejoin="round"`:''}/>`};
 return f(1,'#F0401C',1)+f(.78,'#FF9A1F')+f(.55,'#FFE04A')}
function rays(b,t,k=1){let o='';const R=Math.max(b.w,b.h)*.56+13*k;for(let i=0;i<12;i++){const a=i/12*Math.PI*2+t*.25,r=R*(i%2?.92:1.14),h=.235;o+=`<path d="M${n(b.cx+Math.cos(a-h)*R*.6)} ${n(b.cy+Math.sin(a-h)*R*.6)}L${n(b.cx+Math.cos(a)*r)} ${n(b.cy+Math.sin(a)*r)}L${n(b.cx+Math.cos(a+h)*R*.6)} ${n(b.cy+Math.sin(a+h)*R*.6)}Z" fill="${i%2?'#FFE68A':'#FFC21F'}" stroke="#8A5A00" stroke-width="1.5" stroke-linejoin="round"/>`}return o+`<circle cx="${n(b.cx)}" cy="${n(b.cy)}" r="${n(R*.66)}" fill="#FFF3B8" stroke="#8A5A00" stroke-width="1.5"/>`}
function puffs(b,t,k=1){const N=11,P=[],rx=b.w*.5+5*k,ry=b.h*.5+6*k,r=Math.max(7*k,(rx+ry)*.26);for(let i=0;i<N;i++){const a=i/N*Math.PI*2;P.push([b.cx+Math.cos(a)*rx,b.cy+Math.sin(a)*ry,r+Math.sin(t*2+i*1.7)*.9*k])}
 const c=(g,f)=>P.map((p,i)=>`<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${n(p[2]+g)}" fill="${typeof f==='string'?f:f[i%f.length]}"/>`).join('');return c(2,K)+c(0,['#FFC4E4','#FFE3F4','#D9E8FF'])}
function bits(v,b,t,N,k=1){let o='';for(let i=0;i<N;i++){const q=(t*.32+i/N)%1,s=Math.min(1,q*5,(1-q)*3),side=i%2?1:-1,x=b.cx+side*(b.w*(.36+.2*((i*.618)%1))+9*k)*(1-q*.25)+Math.sin(t*2+i)*2,y=b.cy+b.h*.25-q*(b.h*.75+20*k);if(s<.3)continue;
  o+=v===1?`<circle cx="${n(x)}" cy="${n(y)}" r="${n(2.5*s*k)}" fill="${i%2?'#FFD23F':'#FF7A2E'}" stroke="${K}" stroke-width=".9"/>`:v===2?(i%3?heart(x,y,3.9*s*k,'#FF6FB0'):star(x,y,4.4*s*k,'#fff',.9)):star(x,y,(i%2?5.2:3.8)*s*k,'#FFE14D',1)}return o}
const crest=(v,x,y,k,t)=>`<g transform="translate(${n(x)} ${n(y+Math.sin(t*2.4)*1.1)}) scale(${n(k*10)/10})">${v===1?`<path d="M-7 3 Q-10 -5 -5 -9 Q-5 -5 -2 -4 Q-3 -11 1 -15 Q1 -8 4 -6 Q6 -8 6 -11 Q11 -4 7 3 Q0 7 -7 3Z" fill="#FF5A1F" stroke="${K}" stroke-width="2" stroke-linejoin="round"/><path d="M-3.4 2 Q-4 -3 0 -7 Q4 -3 3.4 2 Q0 4 -3.4 2Z" fill="#FFD23F"/>`:v===2?`<path d="M0 -3 L-9 -9 Q-12 -3 -9 3Z M0 -3 L9 -9 Q12 -3 9 3Z" fill="#FF8FCB" stroke="${K}" stroke-width="2" stroke-linejoin="round"/><circle cy="-3" r="3.2" fill="#FFD6EC" stroke="${K}" stroke-width="1.8"/>`:`<path d="M-8 3 L-9.5 -7 L-4 -2.5 L0 -9.5 L4 -2.5 L9.5 -7 L8 3Z" fill="#FFC93A" stroke="${K}" stroke-width="2" stroke-linejoin="round"/><circle cy="-.6" r="1.7" fill="#FF5B8A"/>`}</g>`;
const TOP={27:5,10:9,26:6},TX={};
// religious and cultural head coverings: a golden glow and a few stars in every mood; never fire, puffs or a sunburst
const COVER={31:1,32:1,33:1,34:1,66:1,67:1,68:1,69:1,70:1};
const behind=(v,b,t,k)=>v===1?flames(b,t,k):v===2?puffs(b,t,k):rays(b,t,k);

// one avatar on the page whose hat and companion are at these stages
function mount(host,L,stage,size,o={}){const A=SFA_AVATAR,v=L.v||0;host.innerHTML=A.svg(A.encode(L),{size,full:!o.lite,label:o.label});const svg=host.firstChild;svg.style.overflow='visible';svg.classList.add('avlive');
 const hat=svg.querySelector('.evhat'),hb=svg.querySelector('.evh'),bk=svg.querySelector('.evb'),box=svg.querySelectorAll('.avcoi');let b=null,src='';const hv=COVER[L.h]?0:v,plain=COVER[L.h];
 if(hat&&stage){const q=hat.getBBox();b={cx:q.x+q.width/2,cy:q.y+q.height/2,w:q.width,h:q.height};if(q.y+q.height>70){b.h=60;b.cy=q.y+30}src=hat.innerHTML;hb.innerHTML=halo(src,PAL[hv].halo,stage>1?7:8,stage>1?.95:.85)+(stage>1?halo(src,PAL[hv].soft,3,.95):'')}
 const it=L.p&&A.CAT.p.items[L.p],c=it&&SFA_COMPANIONS.make({i:L.p,e:it.e,v,room:{l:true,r:true}});
 const draw=t=>{if(b){bk.innerHTML=stage>1&&!plain?behind(v,b,t,1):'';const f=svg.querySelector('.evf')||svg.querySelector('.avbod').appendChild(Object.assign(document.createElementNS('http://www.w3.org/2000/svg','g')));f.setAttribute('class','evf');f.innerHTML=bits(hv,b,t,stage>1?7:4)}
  if(c){const d=c.draw(t),a=c.at(t)[0],B={cx:a.x,cy:a.y,w:a.r*1.7,h:a.r*1.7},g=stage>1?1.14:1,front=a.front!==false&&!!d[1];let bb='',ff='';
   if(stage){const isE=/<text/.test(d.join('')),glow=isE?`<circle cx="${n(a.x)}" cy="${n(a.y)}" r="${n(a.r*1.12)}" fill="${PAL[v].halo}" opacity=".6"/>`:'';bb=(stage>1?behind(v,B,t,.62):'')+glow;ff=bits(v,B,t+3,stage>1?5:3,.8)+'@C'}
   const wrap=s=>g===1?s:`<g transform="translate(${n(a.x*(1-g))} ${n((a.y+a.r)*(1-g))}) scale(${g})">${s}</g>`,big=c.fam==='wrap'?s=>s:wrap,hz=stage&&!/<text/.test(d[1]+d[0])?s=>s&&halo(s,PAL[v].halo,stage>1?5:5.4,.9)+s:s=>s;
   const F=c.fam==='wrap';box[0].innerHTML=(front&&!F?'':bb)+big(hz(d[0]))+(front?'':ff);box[1].innerHTML=front?(F?'':bb)+big(hz(d[1]))+ff:big(hz(d[1]));if(F&&front&&stage)box[0].innerHTML=bb+box[0].innerHTML;
   const bx=box[front?1:0];let top=0;if(stage>1){const m=document.createElementNS('http://www.w3.org/2000/svg','g');m.innerHTML=F?`<circle cx="${a.x}" cy="${a.y}" r="${a.r}"/>`:big(d[front?1:0]);bx.appendChild(m);const q=m.getBBox();m.remove();top=q.y+(F?1:(TOP[L.p]||0))}
   bx.innerHTML=bx.innerHTML.replace('@C',stage>1?crest(v,a.x+(TX[L.p]||0),top,.95,t):'')}};
 draw(o.t||1);return{draw,c}}
return{mount}})();
