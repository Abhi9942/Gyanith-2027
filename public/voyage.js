// Install navigation before downloading Three.js, textures or rolling stock.
import {model} from './geometry.js?v=fast28'
let railView
let trainData,installation,boardRequest=0,trainReady=false
function requestTrain(){
 return trainData??=model('carriage').catch(error=>{trainData=null;throw error})
}
function warmTrain(){
 if(!trainReady&&(draw||loading)&&window.DecompressionStream)requestTrain().catch(()=>{})
}
const railIndex=i=>[0,10,1,12].indexOf(i)
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
const q=s=>document.querySelector(s)
const root=q('#voyage'),track=q('#journey'),copy=q('#portCopy'),canvas=root.querySelector('canvas')
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const chapters={0:'Arrival',10:'Express',1:'The Nexus',12:'Districts',2:'Pro Shows',9:'About Gyanith'}
const route=[0,10,1,12,2,9]
const next=d=>route[route.indexOf(active)+d]
let active=0,busy=false,run=0,draw,look=0,desired=0,pose
let loading=true,pending=null,started=false,journey=null
let touchX=0,touch=null,blockedUntil=0,previousWheel=0,wheelDelta=0,wheelHandled=false
q('#portAudio').prepend(q('#sound'))
function node(tag,text,action){
 const el=document.createElement(tag);el.textContent=text
 if(typeof action==='string')el.href=action
 if(typeof action==='function')el.onclick=action
 return el
}
const cue=node('div','')
cue.id='cityCue';cue.setAttribute('aria-hidden','true');root.append(cue)
const go=i=>()=>i===-1?q('#nightSchedule').scrollIntoView({behavior:reduce.matches?'instant':'smooth'}):jump(i)
const stops=q('#portStops'),board=q('#portPins')
board.id='districts'
const exhibits=node('div','');exhibits.id='exhibits';root.append(exhibits)
const railStyle=document.createElement('style')
railStyle.textContent=`
html.schedule-open,html.schedule-open body{height:auto!important;overflow:visible!important;position:static!important;overscroll-behavior:auto}
@media(max-width:820px),(pointer:coarse){
 html.schedule-open{overflow-x:clip!important;overflow-y:auto!important;overscroll-behavior-y:none;scroll-behavior:auto!important;overflow-anchor:none}
 html.schedule-open body{overflow:visible!important;overscroll-behavior-y:none}
 html.schedule-open body #journey:not([hidden]),html.schedule-open body #journey:not([hidden]) #voyage{height:100lvh!important}
 html.schedule-open body #journey #voyage #portCopy{padding-bottom:max(env(safe-area-inset-bottom),calc(100lvh - 100svh))}
}
html.schedule-open body #journey:not([hidden]),html.schedule-open body #journey:not([hidden]) #voyage{position:relative!important;touch-action:pan-y pinch-zoom!important;overscroll-behavior:auto}
html.schedule-open body #journey:not([hidden]) ~ #nightSchedule:not([hidden]),html.schedule-open body #festivalFoot{display:block!important}
body #nightSchedule{min-height:0;padding:clamp(74px,8vw,110px) max(6%,calc((100vw - 1180px)/2)) 92px;background:#f6f2e9;color:#101927}
body #nightSchedule .runHead{margin-bottom:28px}
body #nightSchedule h2{font:normal clamp(58px,7vw,110px)/1 Tide,Impact,sans-serif;letter-spacing:.01em;text-transform:uppercase}
body #nightSchedule .dateStrip button[aria-pressed=true]:after{background:#e85822}
body #nightSchedule .runRow{border-left:3px solid var(--stripe);margin-top:6px;padding-left:14px;background:#fff9}
body #nightSchedule .runRow strong{font-family:Space,Arial;font-weight:600;overflow-wrap:anywhere}
body #nightSchedule .runRow:is(:hover,[aria-expanded=true]){background:#fff}
body #nightSchedule .dateStrip{flex-wrap:wrap;gap:8px 30px}
@media(max-width:650px){body #nightSchedule .dateStrip{gap:3px 14px}body #nightSchedule .runRow{padding:18px 8px;gap:6px 9px}body #nightSchedule .runRow strong{font-size:17px}body #nightSchedule .dateStrip span{font-size:11px}body #nightSchedule .dateStrip b{font-size:15px}}

 body #journey #voyage{touch-action:pinch-zoom}
 body #journey #voyage.onRail:not([data-stop="12"]) #portCopy{display:block!important;bottom:5%;z-index:5}
 body #journey #voyage.onRail #portCopy :is(small,h2,p){display:none!important}
 body #journey #voyage.onRail #portActions button{min-height:38px;padding:9px 17px!important;background:#04101bc7!important;color:white!important;border:1px solid #ffffff70!important;font:600 12px monospace!important}
 body #journey #voyage:not(.railMoving) #portCopy{opacity:1}
 body #journey #voyage.still #districtSurface{display:none!important}
 
 body #journey #voyage:is(.onRail,.railMoving) :is(#districts,#portDate,.plazaLink){display:none!important}
 body #journey #voyage:is(.onRail,.railMoving) #tidelight{background:linear-gradient(#0207145c,transparent 19%,transparent 78%,#05102770)!important}
 body #journey #voyage[data-stop="12"] #portCopy :is(h2,small,p){display:none!important}
 body #journey #voyage[data-stop="12"] #portCopy{bottom:5%!important;pointer-events:none!important;z-index:5}
 body #journey #voyage[data-stop="12"] #portActions a{pointer-events:auto}
 #districtSurface[hidden]{display:none!important}
 body #journey #voyage.railMoving #districtSurface{pointer-events:none!important}
 dialog.departure::backdrop{background:transparent;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
 dialog.departure iframe{position:absolute;inset:0;z-index:2;pointer-events:none;transform-origin:50% 62%}
 dialog.departure canvas{display:block!important;position:absolute!important;inset:0!important;width:100%!important;height:100%!important;visibility:visible!important;opacity:1!important;mask-image:none!important}
 #railBlackout{position:fixed;inset:0;z-index:2147483646;pointer-events:none;opacity:0;background:#000}
 body #journey #voyage.railMoving #portActions a{pointer-events:none!important}
 body #journey #voyage[data-stop="12"] #portActions a{font-size:clamp(11px,1.1vw,16px)!important;background:#061021db!important;color:#fff!important;border:1px solid #ffffff52!important}
 body #journey #voyage[data-stop="12"] #portActions a:nth-child(1){border-color:#ff916b!important}
 body #journey #voyage[data-stop="12"] #portActions a:nth-child(2){border-color:#74dafa!important}
 body #journey #voyage[data-stop="12"] #portActions a:nth-child(3){border-color:#cf8fff!important}
 body #journey #voyage.railMoving canvas{filter:none!important}
 body #journey #voyage.railMoving #portCopy{opacity:0!important;pointer-events:none!important}
 @media(max-width:650px){body #journey #voyage[data-stop="12"] #portCopy{inset-inline:1%!important}body #journey #voyage[data-stop="12"] #portActions a{padding:8px!important}}
`
document.head.append(railStyle)
const tabs=route.map(i=>{
 const button=node('button','',go(i));button.setAttribute('aria-label',chapters[i]);button.append(node('span',chapters[i]));stops.append(button);return button
})
for(const event of ['pointerenter','focusin','pointerdown']){
 for(const target of [q('#portActions'),...tabs.slice(1,4)]){
  target.addEventListener(event,()=>{if(active===0&&!track.hidden)warmTrain()})
 }
}
const info={
 0:['NIT PUDUCHERRY   /   2027','Gyanith','',['Board train ↓',10]],
 1:['CITY CENTRE','The Nexus','',['View districts ↓',12]],
 10:['GYANITH EXPRESS','On board','',['Next · The Nexus ↓',1]],
 9:['NIT PUDUCHERRY','About Gyanith','',['↑ Pro Shows',2],['Schedule ↓',-1]],
 12:['OVERPASS','Choose a district','',['Events ↗','/events'],['Competitions ↗','/competitions'],['Gaming ↗','/gaming']]
}
const blackout=node('div','')
blackout.id='railBlackout';blackout.setAttribute('aria-hidden','true');document.body.append(blackout)
const opacity=x=>{x=Math.min(1,Math.max(0,x));blackout.style.opacity=String(x*x*(3-2*x))}
let tunnelFrame=0
function throughTunnel(){
 if(ride||busy||track.hidden)return
 if(!draw||reduce.matches)return openStage()
 const token=++run
 busy=true;look=desired=0;copy.inert=true
 root.classList.add('railMoving','travelling')
 root.setAttribute('aria-busy','true')
 const start=performance.now()
 function drive(now){
  if(token!==run||track.hidden){opacity(0);return}
  const t=Math.min(1,(now-start)/3950)
  pose=railView(3+t)
  opacity((t-.63)/.225)
  if(t<1){tunnelFrame=requestAnimationFrame(drive);return}
  busy=false;openStage()
  stop(12)
  // Keep the blackout behind the stage until the dialog is on screen.
  requestAnimationFrame(()=>opacity(0))
 }
 tunnelFrame=requestAnimationFrame(drive)
}
let ride=null
// One gesture takes the audience from the stage lights to first light over the city.
function skyline(rise,day){
 // Climb above the roundabout before crossing the elevated line.
 // Stay on the city side of the viaduct to keep the skyline clear.
 const side=rise*rise*(2-rise)
 return [-2+99*side,46+5*rise,19+48*rise+8*Math.sin(Math.PI*rise),
         4+111*side,72+65*rise,11+25*rise,innerWidth<innerHeight?82:60+10*rise,0,day]
}
function renderAbout(root){
 const photos=[
  ['2017','/art-aa3c1fb72284.webp','The inaugural ceremony'],
  ['2019','/art-17af3f652be7.webp','Opening of Gyanith 2019'],
  ['2023','/gallery23.jpg','Festival highlights in Campus Connect'],
  ['2026','/gallery26.jpg','Opening ceremony in the press']
 ]
 const reel=document.createElement('aside')
 reel.id='afterReel';reel.setAttribute('aria-label','About Gyanith')
 reel.innerHTML='<div class="reelIntro"><small>AFTER HOURS &nbsp; / &nbsp; NIT PUDUCHERRY</small><h2>About Gyanith</h2><p>In 2017, three student festivals came together in Karaikal. A decade later, Gyanith still starts with a question shared across a workbench. What if we tried it this way?</p><p>At NIT Puducherry’s annual technical festival, teams race their prototypes, teach each other new skills and end the day together in front of the stage.</p></div><div class="tapes"><div class="tapeTop"><span>● &nbsp; GYANITH &nbsp; / &nbsp; FESTIVAL</span><button type="button" aria-label="Pause photo strips">Ⅱ Pause</button></div></div>'
 const tapes=reel.lastChild
 for(let j=0;j<2;j++){
  const strip=document.createElement('div');strip.className='photoStrip'
  for(let n=0;n<8;n++){
   const [year,path,desc]=photos[(n+j*2)%4]
   const fig=document.createElement('figure'),img=document.createElement('img'),caption=document.createElement('figcaption')
   img.src=path;img.alt=desc;img.loading='lazy';caption.textContent=year
   if(n>=4||j)fig.setAttribute('aria-hidden','true')
   fig.append(img,caption);strip.append(fig)
  }
  tapes.append(strip)
 }
 let paused=matchMedia('(prefers-reduced-motion: reduce)').matches
 const button=reel.querySelector('button')
 function show(){
  reel.classList.toggle('paused',paused)
  button.textContent=paused?'▶ Play':'Ⅱ Pause'
  button.setAttribute('aria-label',(paused?'Play':'Pause')+' photo strips')
 }
 button.onclick=()=>{paused=!paused;show()};show();root.append(reel)
}

function ensureAbout(){
 if(!root.querySelector("#afterReel"))renderAbout(root)
 for(const img of root.querySelectorAll("#afterReel img"))img.loading="eager"
}
function morning(shell=null,frame=null){
 if(busy||shell?.classList.contains('departure'))return
 ensureAbout()
 const reduced=reduce.matches
 const token=++run
 pending=null
 stop(9)
 if(reduced){shell?.close('summit');return}
 busy=true
 root.classList.add('rising');unlockSchedule(false)
 root.setAttribute('aria-busy','true')
 root.style.setProperty('--story','0')
 if(shell){
  shell.classList.add('departure')
  shell.style.background='transparent'
  shell.setAttribute('aria-label','Sunrise over Gyanith')
  shell.tabIndex=-1;shell.focus({preventScroll:true})
 }
 // The film strips are ready when the text enters, even on a slow connection.
 const glow=node('div','')
 glow.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:8;background:radial-gradient(ellipse at 53% 39%,#fffdf3,#ffd9a688 42%,#fa926810 85%);opacity:0;mix-blend-mode:screen'
 ;(shell||root).append(glow)
 let start
 const ease=(v,a,b)=>{const u=clamp((v-a)/(b-a),0,1);return u*u*(3-2*u)}
 function cleanup(){
  root.classList.remove('rising')
  root.style.removeProperty('--story')
  root.removeAttribute('aria-busy')
  glow.remove()
 }
 function lift(now){
  if(run!==token||track.hidden||(shell&&!shell.open)){cleanup();return}
  start??=now
  const t=Math.min(1,(now-start)/5200)
  const leave=ease(t,0,.29),rise=ease(t,.04,.95),day=ease(t,.19,.8)
  if(frame){
   frame.style.transform='translateY('+(14*leave)+'%) scale('+(1-.16*leave)+')'
   frame.style.opacity=String(1-ease(t,.09,.285))
   if(t>.29)frame.hidden=true
  }
  glow.style.opacity=String(.95*ease(t,.02,.19)*(1-ease(t,.19,.36)))
  pose=skyline(rise,day)
  root.style.setProperty('--story',String(ease(t,.7,1)))
  if(shell&&draw)draw(pose,0,now*.001,9)
  if(t<1){requestAnimationFrame(lift);return}
  cleanup();stop(9)
  shell?.close('summit')
 }
 requestAnimationFrame(lift)
}
function openStage(){
 if(ride || busy || track.hidden)return
 const shell=ride=document.createElement('dialog')
 shell.className='concertView'
 shell.setAttribute('aria-label','The Pulse · Pro Shows')
 shell.style.cssText='position:fixed;inset:0;margin:0;width:auto;height:auto;max-width:none;max-height:none;padding:0;border:0;border-radius:0;background:#000;overflow:hidden'
 const frame=document.createElement('iframe')
 frame.title='Pro Shows and artists';frame.allow='autoplay'
 frame.style.cssText='display:block;width:100%;height:100%;border:0'
 const flags=new URLSearchParams()
 if(new URLSearchParams(location.search).get('preview')==='1')flags.set('preview','1')
 flags.set('stage','1')
 flags.set('v','stage33')
 frame.src='/pulse.html?'+flags
 shell.append(frame)
 document.body.append(shell)
 const previous=document.body.style.overflow
 document.body.style.overflow='hidden'
 function onMessage(e){
  if(e.origin!==location.origin||e.source!==frame.contentWindow||e.data?.journey!=='gyanith-overpass')return
  const to=e.data.to
  if(shell.classList.contains('departure'))return
  if(to==='about'){morning(shell,frame);return}
  if(['districts','proshows','passes'].includes(to))shell.close(to)
 }
 addEventListener('message',onMessage)
 shell.addEventListener('close',()=>{
  removeEventListener('message',onMessage)
  document.body.style.overflow=previous
  const to=shell.returnValue
  shell.remove();ride=null;blockedUntil=performance.now()+320
  if(!to||to==='districts')jump(12,true)
  else if(['proshows','passes'].includes(to))gyRoutes.go(gyRoutes.path(to))
 },{once:true})
 shell.showModal()
 frame.focus()
}

function advance(dir){
 window.dispatchEvent(new CustomEvent('festival:tour-step',{detail:dir}))
 if(journey){
  const position=pose[7]
  if(dir!==Math.sign(journey.end-position)){
   const target=dir>0?Math.ceil(position):Math.floor(position)
   jump(route[target])
  }
  return
 }
 if(!busy&&next(dir)!=null)jump(next(dir))
}
function content(){
 const [tag,name,desc,...actions]=info[active]
 board.hidden=exhibits.hidden=true
 copy.querySelector('small').textContent=tag
 copy.querySelector('h2').textContent=name
 copy.querySelector('p').textContent=desc
 q('#portActions').replaceChildren(...actions.map(([label,d])=>node(typeof d==='string'?'a':'button',label,typeof d==='number'?go(d):d)))
}
function unlockSchedule(on){
 const page=document.documentElement.classList
 const free=on&&!track.hidden
 page.toggle('tour-pinned',!free&&!track.hidden)
 page.toggle('schedule-open',free)
 if(free)touch=null
}
function stop(i){
 if(i===9)ensureAbout()
 if(!info[i])i=0
 journey=null;cue.hidden=true;active=i;busy=false;look=desired=0;pose=endpoint(i)
 unlockSchedule(i===9&&!root.classList.contains('rising'))
 root.dataset.stop=i
 root.classList.toggle('onRail',railIndex(i)>0)
 root.classList.remove('railMoving')
 root.setAttribute('aria-label',chapters[i]+' · Gyanith City tour')
 root.style.backgroundImage=draw?'none':'url(/city-stills/'+(i===10?'coach':i===12||i===9?'bridge':i)+'.webp)'
 root.classList.remove('travelling');root.removeAttribute('aria-busy')
 copy.inert=board.inert=exhibits.inert=false
 tabs.forEach((b,j)=>route[j]===i?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'))
 q('#portProgress').style.transform='scaleX('+Math.max(0,route.indexOf(i))/(route.length-1)+')'
 blockedUntil=i===0?0:performance.now()+200
 content();draw?.(pose,0,reduce.matches?0:performance.now()/1000,i)
}
function endpoint(i){return i===9?skyline(1,1):railView?.(railIndex(i))}
function jump(i,instant=false){
 if(track.hidden||ride||(!instant&&busy&&(!journey||railIndex(i)<0)))return
 const request=++boardRequest
 if(railIndex(i)>0&&!trainReady&&(loading||draw)){
  warmTrain()
  if(draw){
   const btn=q('#portActions button')
   if(btn&&active===0)btn.innerHTML='<span class="gyBoarding" role="status" aria-label="Boarding train"></span>'
   installation??=requestTrain().then(bytes=>draw.installTrain(bytes)).then(()=>{trainReady=true})
   installation.then(()=>{
    if(request===boardRequest&&!track.hidden)jump(i,instant)
   }).catch(error=>{
    console.warn(error);installation=null
    if(request===boardRequest&&!track.hidden){pending=i;fallback()}
   })
   return
  }
 }
 if(instant||i===0)pending=null
 if(active===9&&i!==9&&scrollY>0)scrollTo({top:0,behavior:'instant'})
 if(instant&&busy){++run;cancelAnimationFrame(tunnelFrame);opacity(0);stop(active)}
 if(i===9){if(instant||active===9)return stop(9);return morning()}
 if(i===2){if(!instant&&active===12)throughTunnel();else openStage();return}
 if(!info[i])return
 if(loading&&!draw&&!instant){
  pending=i
  const btn=q('#portActions button')
  if(btn&&i===10)btn.innerHTML='<span class="gyBoarding" role="status" aria-label="Boarding train"></span>'
  return
 }
 const token=++run
 if(scrollY>1)scrollTo({top:0,behavior:'instant'})
 if(!draw||instant||reduce.matches||(!journey&&active===i)||active===9)return stop(i)
 const from=pose[7],end=railIndex(i)
 const times=[0,4800,7350,11750]
 const j=Math.floor(from)
 const elapsed=times[j]+(from-j)*((times[j+1]??times[j])-times[j])
 const duration=Math.max(240,Math.abs(times[end]-elapsed))
 journey={end}
 let lastFrame=performance.now(),moving=0
 busy=true;root.classList.add('railMoving','travelling');root.setAttribute('aria-busy','true')
 copy.inert=board.inert=exhibits.inert=true
 function step(now){
  if(run!==token)return
  // Limit time jumps when a tab resumes. Reverse from the rendered camera
  // position instead of teleporting back to the last station.
  if(!document.hidden)moving+=clamp(now-lastFrame,0,100)
  lastFrame=now
  const t=Math.min(1,moving/duration)
  const s=from+(end-from)*t*t*(3-2*t)
  pose=railView(s)
  q('#portProgress').style.transform='scaleX('+s/(route.length-1)+')'
  if(t<1)requestAnimationFrame(step);else stop(i)
 }
 requestAnimationFrame(step)
}
window.cityJump=jump
q('#replay').addEventListener('click',()=>jump(0,true))
addEventListener('keydown',e=>{
 if(!eligible()||busy||reduce.matches||e.target.closest('input,select,textarea')||!['ArrowLeft','ArrowRight'].includes(e.key))return
 desired=clamp(desired+(e.key==='ArrowLeft'?1:-1)*.05,-.26,.26)
})
let drag
root.addEventListener('pointerdown',e=>{if(!e.target.closest('button,a')&&!busy)drag=[e.clientX,desired]})
root.addEventListener('pointermove',e=>{
 if(busy||reduce.matches)return
 if(e.target.closest('#districts,#exhibits,#portActions')){desired=look;return}
 desired=drag?clamp(drag[1]+(e.clientX-drag[0])/innerWidth*.7,-.35,.35):e.pointerType==='mouse'?(.5-e.clientX/innerWidth)*.046:0
})
for(const event of ['pointerup','pointercancel'])addEventListener(event,()=>{drag=null;desired=0})
function routed(){
 if(ride&&location.pathname!=='/')ride.close('route')
 q('#nightSchedule').hidden=track.hidden
 if(track.hidden){boardRequest++;unlockSchedule(false);pending=null;journey=null;run++;busy=false;cancelAnimationFrame(tunnelFrame);opacity(0);return}
 loadCity()
 jump(active,true)
}
new MutationObserver(routed).observe(track,{attributes:true,attributeFilter:['hidden']})
addEventListener('festival:navigate',routed)
addEventListener('programme:update',()=>queueMicrotask(content))
addEventListener('concert:change',content)
let resizeFrame=0
addEventListener('resize',()=>{
 if(resizeFrame||track.hidden||scrollY>=innerHeight)return
 resizeFrame=requestAnimationFrame(()=>{
  resizeFrame=0
  if(!busy&&!track.hidden&&scrollY<innerHeight){
   pose=endpoint(active);draw?.(pose,0,reduce.matches?0:performance.now()/1000,active)
  }
 })
})
reduce.onchange=()=>jump(active,true)
stop(active)
const entry=new URLSearchParams(location.search)
if((entry.get('preview')==='1'&&entry.get('ride')==='1'&&location.pathname==='/')){
 requestAnimationFrame(()=>{
  if(ride||track.hidden)return
  document.querySelector('#skip')?.click()
  stop(0);jump(10)
 })
}
if(entry.get('train')==='1'&&location.pathname==='/'){
 const board=()=>{q('#skip')?.click();jump(10)}
 const ready=()=>{
  if(q('#intro').dataset.ready||q('#intro').hidden||document.readyState==='complete')board()
  else requestAnimationFrame(ready)
 }
 requestAnimationFrame(ready)
}
import('./timetable.js?v=reg27').then(m=>{m.timetable();q('#nightSchedule').hidden=track.hidden}).catch(console.warn)
if(!reduce.matches&&!matchMedia('(max-width:800px), (pointer:coarse)').matches)import('./clouds.js?v=summit16').then(m=>m.cloudBank(q('#intro'))).catch(console.warn)
addEventListener('arrival:move',({detail:t})=>{
 if(!draw||reduce.matches||track.hidden||busy||active!==0)return
 if(innerWidth<800&&t<1&&performance.now()-last<29)return
 last=performance.now()
 const final=endpoint(0)
 const u=t*t*(3-2*t)
 const height=76*(1-u)**1.72
 // Approach over the south end of the boulevard and ease into the exact
 // arrival pose. The last frame and first interactive frame share a lens.
 const p=[-9*(1-u),final[1]+(-68-final[1])*(1-u),2.5+height,
          0,18*(1-u),2.02+height*.095,53+12*(1-u)]
 draw(p,0,performance.now()*.001,0)
})
addEventListener('arrival:end',()=>{
 if(active===0&&draw&&!busy)draw(endpoint(0),0,performance.now()*.001,0)
})
let last=0,cityFrame=0,inView=false
function wakeCity(){
 if(inView&&draw&&!document.hidden&&!reduce.matches&&!cityFrame)cityFrame=requestAnimationFrame(tick)
}
new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;wakeCity()}).observe(root)
document.addEventListener('visibilitychange',wakeCity)
reduce.addEventListener('change',wakeCity)
function tick(now){
 cityFrame=0
 if(!draw||!inView||document.hidden||reduce.matches)return
 wakeCity()
 if(!draw||reduce.matches||!q('#intro').hidden||document.hidden||q('dialog[open]')||track.hidden||scrollY>=innerHeight||now-last<(innerWidth<800?30:16))return
 const dt=Math.min(.1,(now-last)*.001)
 last=now;look+=(desired-look)*(1-Math.exp(-5*dt))
 draw(pose,busy?0:look,now*.001,active)
}
function fallback(){run++;cancelAnimationFrame(tunnelFrame);opacity(0);loading=false;draw=null;root.classList.remove('ready');root.classList.add('still');stop(pending??active);pending=null}
function loadCity(){
 if(started||track.hidden)return
 started=true
 canvas.addEventListener('webglcontextlost',fallback)
if(!window.DecompressionStream)fallback()
else {
 const timeout=setTimeout(()=>{if(loading)fallback()},15000)
 Promise.all([import('./rail.js?v=fast28'),import('./afterhours.js?v=fast28')])
 .then(([rail,city])=>{railView=rail.railView;return city.createCity(canvas)})
 .then(render=>{
 clearTimeout(timeout)
 loading=false;draw=render;root.classList.remove('still');root.classList.add('ready');if(!root.classList.contains('rising'))stop(active);wakeCity()
 if(pending!==null){const i=pending;pending=null;jump(i)}
}).catch(error=>{clearTimeout(timeout);console.warn(error);fallback()})
}
}
loadCity()

function inTour(){
 return !track.hidden&&!q('#festivalBar[data-menu]')&&!q('dialog[open]')&&track.getBoundingClientRect().bottom>innerHeight*.35
}
function eligible(){
 return inTour()&&!q('main').inert&&q('#intro').hidden
}
// Once the final scene opens, use one native scroll surface all the way
// through the footer. Only an explicit control re-enters the phone tour.
const phoneScroll=matchMedia('(max-width: 820px), (pointer:coarse)')
function browsing(){return active===9&&!busy&&phoneScroll.matches}
function consume(dir){return busy||(active===9?dir<0&&scrollY<=1:dir>0||active!==0)}
window.addEventListener('wheel',e=>{
 if(browsing()||e.ctrlKey||e.metaKey||Math.abs(e.deltaY)<=Math.abs(e.deltaX)||!inTour())return
 if(!q('#intro').hidden&&e.deltaY>0)q('#skip')?.click()
 if(!eligible())return
 const now=performance.now(),dir=Math.sign(e.deltaY),tail=now-previousWheel<145
 previousWheel=now
 if(!tail||Math.sign(wheelDelta)!==dir){wheelDelta=0;wheelHandled=false}
 if(active===9&&!busy&&!consume(dir))return
 if(!consume(dir)&&now>=blockedUntil&&!wheelHandled)return
 e.preventDefault()
 if((busy&&!journey)||now<blockedUntil){wheelHandled=true;wheelDelta=dir;return}
 wheelDelta+=e.deltaY*(e.deltaMode===0?1:20)
 if(wheelHandled||Math.abs(wheelDelta)<5)return
 wheelHandled=true
 advance(Math.sign(wheelDelta))
},{passive:false})
window.addEventListener('touchstart',e=>{
 touch=active!==9&&inTour()&&!e.target.closest('input,textarea,select')&&e.touches.length===1?e.touches[0].clientY:null
 if(touch!==null)touchX=e.touches[0].clientX
},{passive:true})
window.addEventListener('touchmove',e=>{
 if(active===9||touch===null||e.touches.length!==1||!e.cancelable){touch=null;return}
 const dy=touch-e.touches[0].clientY,dir=Math.sign(dy)
 if(!consume(dir)||Math.abs(e.touches[0].clientX-touchX)>Math.abs(dy))return
 if(e.cancelable)e.preventDefault()
 if(busy&&!journey){touch=null;return}
 if(Math.abs(dy)>34){
  touch=null
  if(!q('#intro').hidden&&dir>0)q('#skip')?.click()
  if(eligible())advance(dir)
 }
},{passive:false})
for(const event of ['touchend','touchcancel'])window.addEventListener(event,()=>{touch=null},{passive:true})
window.addEventListener('keydown',e=>{
 if(browsing()||!eligible()||e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented||e.target.closest('input,textarea,select,[contenteditable]'))return
 const dir=({ArrowDown:1,ArrowUp:-1,PageDown:1,PageUp:-1})[e.key]
 if(dir&&consume(dir)){e.preventDefault();if(!e.repeat)advance(dir)}
})

// Opt-in, local-only diagnostics for the sample tour. No data is sent.
if(entry.get('preview')==='1'&&entry.get('profile')==='1'){
 const panel=document.createElement('pre')
 panel.style.cssText='position:fixed;z-index:2147483647;top:12%;left:4px;padding:8px;background:#020910ed;color:white;font:11px/1.4 monospace;pointer-events:none'
 document.body.append(panel)
 const show=()=>{
  const items=performance.getEntriesByType('measure').filter(x=>x.name.startsWith('Gyanith '))
  const files=performance.getEntriesByType('resource').filter(x=>x.name.includes('.planes.gz'))
  const paint=performance.getEntriesByName('first-contentful-paint')[0]
  const rendered=items.find(x=>x.name.includes('first render'))
  panel.textContent=['Tour timings (ms)','First content '+(paint?.startTime.toFixed(0)??'…'),'3D submitted '+(rendered?(rendered.startTime+rendered.duration).toFixed(0):'…'),...items.map(x=>x.name.slice(8)+' '+x.duration.toFixed(1)),...files.map(x=>x.name.split('/').pop().split('.')[0]+' transfer '+x.duration.toFixed(1))].join('\n')
 }
 const observer=new PerformanceObserver(show)
 observer.observe({entryTypes:['measure','resource','paint']})
 show()
}
