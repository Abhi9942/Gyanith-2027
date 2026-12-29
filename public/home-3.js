
(()=>{
 const box=document.querySelector('#arcadeBox'),el=s=>box.querySelector(s),surface=el('canvas'),g=surface.getContext('2d'),start=el('#ignite'),panel=el('#gamePanel'),pause=el('#halt')
 const gameLink='<a class="playGame" href="/arcade"><svg viewBox="0 0 28 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M9 3h10q4 0 5 4l2 8q0 5-5 2l-3-3h-8l-3 3q-5 3-5-2l2-8q1-4 5-4Z"/><path d="M6 9h6M9 6v6"/><circle cx="18" cy="10" r=".8"/><circle cx="21" cy="7" r=".8"/></svg>Play game</a>'


 function addPlay(){const nav=document.querySelector('.switcher');if(location.pathname==='/gaming'&&nav&&!document.querySelector('.raceStrip'))nav.insertAdjacentHTML('afterend','<a href="/arcade" class="raceStrip">Solar Rush &nbsp; / &nbsp; Enter race ↗</a>')}
 new MutationObserver(addPlay).observe(document.querySelector('#page'),{childList:true});addPlay()
 if(matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches){
 document.addEventListener('pointermove',e=>{const tile=e.target.closest('.ticket,.cards .card');if(!tile)return
 const r=tile.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top
 for(const [k,v] of Object.entries({px:x+'px',py:y+'px',yaw:(x/r.width-.5)*34+'deg',pitch:(.5-y/r.height)*26+'deg'}))tile.style.setProperty('--'+k,v)})
 document.addEventListener('pointerout',e=>{const t=e.target.closest('.ticket,.cards .card');if(t&&!t.contains(e.relatedTarget))t.style.removeProperty('--px')})
 }
 let W,H,X,Y,unit,back,raf,last,state='ready',time=0,dist=0,lane=0,pos=0,rows=[],bonus=0,best=0,score=0,sparks=[],flash=0,next=0,streak=0,source
 try{best=Number(localStorage.getItem('gyanith-solar-best'))||0}catch{}
 const fmt=n=>String(n).padStart(5,'0'),tau=2*Math.PI
 function polygon(ctx,fill,...v){ctx.fillStyle=fill;ctx.beginPath();ctx.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)ctx.lineTo(v[i],v[i+1]);ctx.closePath();ctx.fill()}
 function line(ctx,col,w,x,y,u,v){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()}
 function disk(ctx,x,y,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()}
 function sky(demo=false){
 W=demo?480:box.clientWidth;H=demo?294:box.clientHeight;X=W/2;Y=.38*H;unit=Math.min(W*.285,H*.34)
 const d=demo?1:Math.min(devicePixelRatio,1.65);surface.width=W*d;surface.height=H*d;g.setTransform(d,0,0,d,0,0)
 back=document.createElement('canvas');back.width=surface.width;back.height=surface.height
 const b=back.getContext('2d');b.scale(d,d)
 let seed=2027;const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 const r=Math.min(H*.139,W*.22),cy=Y-r*.67
 const glow=b.createRadialGradient(X,cy,0,X,cy,Math.max(H*.67,W*.65))
 ;['#fffab7','#ff7827','#982534','#331630','#0e0c22','#050817'].forEach((s,i)=>glow.addColorStop([0,.14,.27,.45,.68,1][i],s))
 b.fillStyle=glow;b.fillRect(0,0,W,H)
 for(let i=0;i<380;i++)disk(b,rnd()*W,rnd()*Y,rnd()*1.2,'#ffddbd99')
 b.save();b.shadowColor='#ff6719';b.shadowBlur=25;disk(b,X,cy,r,'#fff0a9');disk(b,X,cy-r*.04,r*.961,'#140d1b');b.restore()
 for(let j=0;j<3;j++){
 const step=W/65
 for(let i=0;i<65;i++){
 const x=i*step,h=(.03+rnd()*.2)*H*(.08+Math.abs(x-X)/X)
 b.fillStyle=['#5d2331','#341829','#140f22'][j];b.fillRect(x,Y-h,step+1,h+1)
 for(let k=4;k<h;k+=6)if(rnd()>.5)b.fillStyle='#ff985472',b.fillRect(x+2,Y-k,step*.46,1.5)
 }}
 const ground=b.createLinearGradient(0,Y,0,H);ground.addColorStop(0,'#562132');ground.addColorStop(.35,'#171225');ground.addColorStop(1,'#070815');b.fillStyle=ground;b.fillRect(0,Y,W,H-Y)
 for(let j=-20;j<=20;j++)line(b,'#fc704532',1,X,Y,X+j*unit*.65,H)
 polygon(b,'#10111f',X-2,Y,X+2,Y,X+unit*2.25,H,X-unit*2.25,H)
 for(let j of [-1.5,-.5,.5,1.5])line(b,Math.abs(j)>1?'#ff995f':'#564058',Math.abs(j)>1?3:1,X,Y,X+j*unit*1.5,H)
 }
 const project=z=>1/(1+z*.34),groundY=p=>Y+p*H*.41333
 function craft(x,y,s){
 g.save();g.translate(x,y);g.rotate((lane-pos)*.2);g.scale(s,s)
 for(const side of [-1,1]){
 g.save();g.scale(side,1)
 const trail=g.createLinearGradient(0,0,0,1.6);trail.addColorStop(0,'#8ffaff');trail.addColorStop(.17,'#1bdcffb0');trail.addColorStop(1,'#1760ff00')
 polygon(g,trail,.25,.02,.45,.02,.52,1.6,.35,1.6)
 polygon(g,'#6c342e',0,-.65,.76,.08,.2,.24,0,.16)
 polygon(g,'#ff8940',0,-.76,.77,.04,.33,-.02)
 polygon(g,'#ffdeb1',.15,-.3,.76,.04,.48,.03)
 polygon(g,'#fff4d9',0,-.78,.22,-.07,0,.18)
 polygon(g,'#203347',0,-.51,.125,-.14,0,-.06)
 g.shadowColor='#34faff';g.shadowBlur=14;line(g,'#bdffff',.066,.24,.1,.49,.08);g.restore()
 }g.restore()
 }
 function draw(){
 g.drawImage(back,0,0,W,H)
 for(let i=28;i>=0;i--){
 const z=i*1.5-dist%1.5,p=project(z),y=groundY(p),u=unit*p
 line(g,'#ff7e472b',1,0,y,W,y)
 for(let side of [-1,1]){
 const x=X+side*1.56*u
 line(g,'#ff502d',Math.max(1,4*p),x,y,x,y-u*.28)
 line(g,'#ffe4ad',Math.max(1,2*p),x,y,x,y-u*.24)
 if(i%2===0)line(g,'#f7e3d296',Math.max(1,p*3),X+side*u*.5,y,X+side*unit*project(z+.62)*.5,groundY(project(z+.62)))
 }}
 for(let i=rows.length-1;i>=0;i--){
 const row=rows[i],p=project(row.at-dist),y=groundY(p),s=unit*p
 if(row.done||row.at-dist>30)continue
 for(let k=-1;k<=1;k++){
 const x=X+k*s;g.save();g.translate(x,y);g.scale(s,s)
 if(row.bad.includes(k)){
 polygon(g,'#89272b',-.39,0,-.39,-.32,.39,-.32,.39,0)
 polygon(g,'#ff7843',-.39,-.32,-.33,-.4,.33,-.4,.39,-.32)
 for(let j=-.34;j<.26;j+=.2)polygon(g,'#ffe8b8',j,-.04,j+.13,-.28,j+.22,-.28,j+.09,-.04)
 line(g,'#ff6030',.03,-.39,0,.39,0)
 }else if(k===row.gem){
 g.translate(0,-.185);g.shadowColor='#1bfaff';g.shadowBlur=14*p
 polygon(g,'#66fcff',0,-.19,.13,0,0,.18,-.13,0);polygon(g,'#008de9',0,-.19,.13,0,0,.18);polygon(g,'#edffff',0,-.19,0,-.025,-.13,0)
 }g.restore()
 }}
 craft(X+pos*unit,groundY(1),unit*.46)
 for(const a of sparks){g.globalAlpha=a.life;disk(g,a.x,a.y,2.4,a.color)}g.globalAlpha=1
 if(flash>0){g.fillStyle='rgba(255,66,14,'+flash+')';g.fillRect(0,0,W,H)}
 }
 let seed=0,initialSeed=0,steps=0,moves=[],acc=0
 const courseRandom=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 function spawn(){
 const safe=Math.floor(courseRandom()*3)-1
 let bad=[-1,0,1].filter(k=>k!==safe)
 if(time<12||courseRandom()<.42)bad.splice(Math.floor(courseRandom()*2),1)
 rows.push({at:next,gem:safe,bad});next+=Math.max(6.5,(6+Math.min(7,time*.14))*.87)
 }
 function tick(dt){
 time+=dt;dist+=dt*(6+Math.min(7,time*.14));pos+=(lane-pos)*(1-Math.exp(-dt*17))
 while(next<dist+30)spawn()
 for(const row of rows)if(!row.done&&row.at<=dist){
 row.done=true
 const actual=Math.round(pos)
 if(row.bad.includes(actual)){flash=.24;setState('over');return}
 if(row.gem===actual){
 streak++;bonus+=50;el('#fuel').textContent='+50  ◆  ×'+streak
 for(let i=0;i<16;i++)sparks.push({x:X+pos*unit,y:groundY(1)-10,vx:Math.random()*240-120,vy:Math.random()*230-200,life:1,color:'#71fafa'})
 }else{streak=0;el('#fuel').textContent=''}
 }
 rows=rows.filter(r=>r.at>dist-1);sparks=sparks.filter(a=>(a.life-=dt*2)>0)
 for(let a of sparks){a.x+=a.vx*dt;a.y+=a.vy*dt;a.vy+=320*dt}
 score=Math.floor(dist*2)+bonus;el('#points').textContent=fmt(score)
 }
 function loop(now){
 if(!box.open)return
 let dt=Math.min(.05,(now-last)/1000);last=now
 if(state==='run'){acc+=dt;while(acc>=1/60&&state==='run'){steps++;tick(1/60);acc-=1/60}}
 flash=Math.max(0,flash-dt);draw()
 if(state==='run'||flash>0)raf=requestAnimationFrame(loop)
 }
const submitRun=el('#publishRun'),rankMsg=el('#rankMsg')
submitRun.onclick=async()=>{
 submitRun.disabled=true
 try{
 const r=await fetch('/score',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({score,steps,seed:initialSeed,moves})})
 if(r.status===401){rankMsg.innerHTML='<a href="/login" target="_blank" rel="noopener">Sign in in a new tab</a> and retry.';return}
 if(!r.ok)throw Error()
 const data=await r.json()
 rankMsg.textContent=data.player+' · Best '+data.score
 submitRun.hidden=true
 }catch{rankMsg.textContent='Could not post this run. Try again.'}finally{submitRun.disabled=false}
}
 function setState(mode){
 submitRun.hidden=mode!=='over'||!score;rankMsg.textContent=''
 state=mode;panel.hidden=mode==='run';pause.disabled=mode!=='run';el('#steer').hidden=mode!=='run'
 if(mode==='over'&&score>best){best=score;try{localStorage.setItem('gyanith-solar-best',String(best))}catch{}}
 el('#record').textContent=fmt(best)
 if(mode==='run'){cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(loop);pause.focus({preventScroll:true});return}
 el('#fuel').textContent=''
 el('h2').textContent=mode==='ready'?'Solar Rush':mode==='paused'?'Paused':'Run over'
 el('p').textContent=mode==='over'?'Score '+score+'  ·  '+Math.floor(dist)+' m  ·  '+bonus/50+' crystals':'Dodge the orange barriers. Collect cyan crystals for 50 points each. Use arrows, A/D or swipe.'
 start.textContent=mode==='ready'?'Start run ↗':mode==='paused'?'Resume ↗':'Race again ↗'
 start.focus({preventScroll:true})
 }
 function reset(){seed=initialSeed=crypto.getRandomValues(new Uint32Array(1))[0];steps=acc=0;moves=[];time=dist=lane=pos=score=bonus=flash=streak=0;next=13;rows=[];sparks=[];el('#points').textContent=fmt(0);while(next<30)spawn()}
 start.onclick=()=>{if(state!=='paused')reset();setState('run')}
 pause.onclick=()=>setState('paused')
 el('#exitGame').onclick=()=>box.close()
 function moveLane(d){if(state==='run'&&d){moves.push([steps,d]);lane=Math.max(-1,Math.min(1,lane+d))}}
 el('#steer button:first-child').onclick=()=>moveLane(-1)
 el('#steer button:last-child').onclick=()=>moveLane(1)
 let downX
 surface.onpointerdown=e=>{downX=e.clientX;surface.setPointerCapture(e.pointerId)}
 surface.onpointerup=e=>{if(downX==null)return;let dx=e.clientX-downX;moveLane(Math.abs(dx)>16?Math.sign(dx):e.clientX<surface.getBoundingClientRect().left+X?-1:1);downX=null}
 box.addEventListener('keydown',e=>{
 const k=e.key.toLowerCase()
 if(['arrowleft','arrowright','a','d','p',' '].includes(k)){
 e.preventDefault();if(e.repeat)return
 if(k==='p'||k===' '){if(state==='run')pause.click();else start.click()}else moveLane(k==='a'||k==='arrowleft'?-1:1)
 }})
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='run')setState('paused')})
 addEventListener('blur',()=>{if(state==='run')setState('paused')})
 addEventListener('resize',()=>{if(box.open){sky();draw()}})
let prepared=false,previous=-1
window.solarAttract=t=>{
 if(box.open)return surface
 if(!prepared){sky(true);prepared=true}
 dist=t*6;time=t;pos=.68*Math.sin(t*1.7);flash=0;sparks=[]
 rows=[0,1,2,3,4].map((k)=>({at:dist+((k*7+35-dist%35)%35),gem:k%2?1:0,bad:[k%2?-1:1]}))
 draw();return surface
}
const entry=document.createElement('a');entry.className='track';entry.href='/arcade';entry.setAttribute('aria-label','Race in Solar Rush');entry.innerHTML='<span>Solar Rush &nbsp; / &nbsp; Enter race ↗</span>';scenes[2].firstElementChild.replaceWith(entry)
function openArcade(){
 if(box.open)return
 if(opening)finish()
 prepared=false;previous=-1;drawer(false);reset();box.showModal();sky();setState('ready');draw()
 }
 document.addEventListener('click',e=>{const a=e.target.closest('a[href="/arcade"]');if(a){source=a}},true)
 box.onclose=()=>{if(box.open)return;state='ready';cancelAnimationFrame(raf);if(location.pathname==='/arcade')gyRoutes.go(source?.isConnected&&source.pathname==='/arcade'&&source.closest('#page')?'/gaming':'/',true);source?.focus({preventScroll:true})}
 if(location.pathname==='/arcade')openArcade()
 addEventListener('festival:navigate',()=>{if(location.pathname==='/arcade')openArcade();else if(box.open)box.close()})
})()
