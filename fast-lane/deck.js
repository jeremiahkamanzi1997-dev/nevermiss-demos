
const $=s=>document.querySelector(s), slides=[...document.querySelectorAll('.slide')], stage=$('#stage');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const BAYER=[0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21].map(v=>(v+.5)/64);
function fit(){const k=Math.min(innerWidth/1600,innerHeight/900);stage.style.transform=`scale(${k}) translate(-50%,-50%)`}
addEventListener('resize',fit);fit();

/* ---------- cover: truck as dithered particles that burst and reassemble ---------- */
const hero=$('#hero'),hc=hero.getContext('2d'),W=800,H=900,S=4;let parts=[],mouse={x:-999,y:-999},raf=0;
const img=document.createElement('canvas');img.width=800;img.height=640;{const t=img.getContext('2d');t.textAlign='center';t.font='800 220px "Avenir Next Condensed",Impact,sans-serif';
 const put=(s,y,c)=>{t.fillStyle=c;t.fillText(s,470,y,600)};put(P.wordmark[0],280,'#f4f1ec');put(P.wordmark[1],500,'#e5262b')}
{const cw=W/S|0,ch=H/S|0,o=document.createElement('canvas');o.width=cw;o.height=ch;const g=o.getContext('2d');
 const k=(cw*.98)/img.width,dw=img.width*k,dh=img.height*k,ox=(cw-dw)/2,oy=(ch-dh)/2;g.drawImage(img,ox,oy,dw,dh);const d=g.getImageData(0,0,cw,ch).data;
 for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){const i=(y*cw+x)*4;if(!d[i+3])continue;const r=d[i],gg=d[i+1],b=d[i+2];
  const t=BAYER[(y&7)*8+(x&7)],edge=Math.max(0,Math.min(1,(x-ox)/30,(ox+dw-x)/10,(y-oy)/45,(oy+dh-y)/25));
  if(edge<=t)continue;const q=v=>Math.min(255,Math.floor(Math.max(0,(v-128)*1.3+134)/64+t)*64);const R=q(r),G=q(gg),B=q(b);if(R+G+B<64)continue;
  parts.push({hx:x*S,hy:y*S,x:0,y:0,vx:0,vy:0,c:`rgb(${R},${G},${B})`})}
 parts.sort((m,n)=>m.c<n.c?-1:1);
 setTimeout(burst)}
function burst(){for(const p of parts){const a=Math.random()*6.283,v=6+Math.random()*26;if(reduce){p.x=p.hx;p.y=p.hy}else{p.x=W*.5;p.y=H*.5;p.vx=Math.cos(a)*v;p.vy=Math.sin(a)*v}}cancelAnimationFrame(raf);frames=0;tick()}
let frames=0;function tick(){hc.clearRect(0,0,W,H);const pull=Math.min(.05,Math.max(0,(frames++-14)*.0016));let c='';
 for(const p of parts){p.vx+=(p.hx-p.x)*pull;p.vy+=(p.hy-p.y)*pull;const dx=p.x-mouse.x,dy=p.y-mouse.y,q=dx*dx+dy*dy;if(q<4900&&q>1){const f=(4900-q)/4900*3,m=Math.sqrt(q);p.vx+=dx/m*f;p.vy+=dy/m*f}
  const damp=pull?.84:.95;p.vx*=damp;p.vy*=damp;p.x+=p.vx;p.y+=p.vy;if(p.c!==c)hc.fillStyle=c=p.c;hc.fillRect(p.x,p.y,S-1,S-1)}
 if(!reduce&&slides[0].classList.contains('on'))raf=requestAnimationFrame(tick)}
hero.addEventListener('click',e=>{e.stopPropagation();burst()});
hero.addEventListener('mousemove',e=>{const r=hero.getBoundingClientRect();mouse={x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}});
hero.addEventListener('mouseleave',()=>mouse={x:-999,y:-999});

/* ---------- slide change: ordered-dither wipe ---------- */
const wipe=$('#wipe').getContext('2d');let cur=0,busy=false;
function paint(t,dir){wipe.clearRect(0,0,160,90);for(let y=0;y<90;y++)for(let x=0;x<160;x++){const s=(dir>0?x:159-x)/160,v=t*2.2-s-BAYER[(y&7)*8+(x&7)]*.6;
 if(v>0&&v<1){wipe.fillStyle=v<.12||v>.9?'#e5262b':'#0b0b0c';wipe.fillRect(x,y,1,1)}}}
function show(n){slides[cur].classList.remove('on');cur=n;slides[n].classList.add('on');$('#bar').style.width=(n+1)/slides.length*100+'%';history.replaceState(null,'','#'+(n+1));if(n!==4)stopCall();if(n===0&&parts.length)burst()}
function go(n){n=Math.max(0,Math.min(slides.length-1,n));if(n===cur||busy)return;if(reduce)return show(n);
 busy=true;const dir=n>cur?1:-1,start=performance.now();let swapped=false;
 (function f(now){const t=Math.min(1,(now-start)/760);paint(t,dir);if(!swapped&&t>=.5){show(n);swapped=true}
  if(t<1)requestAnimationFrame(f);else{wipe.clearRect(0,0,160,90);busy=false}})(start)}
addEventListener('keydown',e=>{if(['ArrowRight','ArrowDown','PageDown',' '].includes(e.key)){if(e.target.tagName==='BUTTON'&&e.key===' ')return;e.preventDefault();go(cur+1)}else if(['ArrowLeft','ArrowUp','PageUp'].includes(e.key)){e.preventDefault();go(cur-1)}else if(e.key==='Home')go(0);else if(e.key==='End')go(slides.length-1);else if(e.key==='f')document.documentElement.requestFullscreen()});
let tx=0;addEventListener('touchstart',e=>tx=e.touches[0].clientX);addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>50)go(cur+(d<0?1:-1))});
stage.addEventListener('click',e=>{if(!e.target.closest('button,#hero'))go(cur+(e.clientX<innerWidth*.2?-1:1))});

/* ---------- sample call playback ---------- */
const cues=P.cues,audio=$('#audio'),chat=$('#chat'),btn=$('#play');let shown=0;
function add(c){const d=document.createElement('div');d.className='msg '+c.who;d.innerHTML=`<small>${c.who==='ai'?'NeverMiss':'Caller'}</small>${c.text}`;chat.append(d);while(chat.children.length>5)chat.firstChild.remove()}
audio.addEventListener('timeupdate',()=>{while(shown<cues.length&&audio.currentTime>=cues[shown].t)add(cues[shown++]);if(shown>=P.cues.length-1)$('#alert').classList.add('show')});
function reset(){shown=0;chat.innerHTML='';$('#alert').classList.remove('show')}
function stopCall(){audio.pause();btn.textContent='▶ Play the call'}
audio.addEventListener('ended',()=>btn.textContent='↻ Play again');
btn.addEventListener('click',()=>{if(!audio.paused)return stopCall();if(audio.ended||!audio.currentTime){reset();audio.currentTime=0}audio.play();btn.textContent='❚❚ Pause'});

const start=parseInt(location.hash.slice(1),10);if(start>1&&start<=slides.length)show(start-1);else $('#bar').style.width=100/slides.length+'%';
