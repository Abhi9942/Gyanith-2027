import { coast } from './coast.js?v=light19'
import { lightSpeed } from './light-speed.js?v=1'

// The festival router replaces these elements on navigation and feed refresh.
class Horizon extends HTMLElement {
 connectedCallback(){
  coast(this.querySelector('.festivalCoast'),this.parentElement.dataset.route==='passes'?4:2)
  this.dispose=lightSpeed(this.querySelector('.festivalLight'))
 }
 disconnectedCallback(){this.dispose?.()}
}
customElements.define('gy-horizon',Horizon)

// Adapted from Rahil Vahora's ScannerCardStream. One 2D particle surface
// per visible tier avoids allocating a WebGL context per sponsor category.
class ScannerCardStream extends HTMLElement {
 connectedCallback(){
  const root=this.shadowRoot||this.attachShadow({mode:'open'})
  const section=this.closest('.tierWall')
  const records=[...section.querySelectorAll('.logos article')]
  if(!records.length)return
  const title=section.querySelector('h3').textContent
  const index=[...section.parentElement.querySelectorAll('.tierWall')].indexOf(section)
  root.innerHTML='<link rel="stylesheet" href="/stream.css?v=glass3"><div class="scene"><div class="track"></div><canvas aria-hidden="true"></canvas><div class="beam" aria-hidden="true"></div></div><div class="controls"><button aria-label="Previous sponsor">←</button><button class="pause" aria-label="Pause stream">Ⅱ</button><button aria-label="Next sponsor">→</button></div>'
  const scene=root.querySelector('.scene'), track=root.querySelector('.track')
  const canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d')
  const [prev,toggle,next]=root.querySelectorAll('button')
  root.querySelector('link').onload=()=>{this.setAttribute('ready','');measure()}
  const media=matchMedia('(prefers-reduced-motion:reduce)')
  const events=new AbortController(),opt={signal:events.signal}
  const count=records.length
  const palettes=[['#391288','#b777ff','#66e4ff'],['#042767','#149bba','#99ffd8'],['#64164b','#e85891','#ffd2e3'],['#25318b','#5273f8','#fdbef2'],['#422084','#d56ca6','#ffcb88']]
  function card(record,n){
   const name=record.querySelector('h3').textContent
   const details=record.querySelector('p').textContent.trim()
   const link=record.querySelector('a[href]')
   const el=document.createElement(link?'a':'button')
   el.className='card'
   el.setAttribute('aria-label',name+(link?' · Visit website':' · Sponsor details'))
   if(link){
    el.href=link.href;el.target='_blank';el.rel='noopener noreferrer'
   }else el.onclick=()=>record.querySelector('.inspectPartner')?.click()
   el.draggable=false
   const palette=palettes[(index*2+n)%palettes.length]
   palette.forEach((v,i)=>el.style.setProperty('--c'+i,v))
   el.innerHTML='<span class="face front"><span class="lines"></span><span class="logo"></span><span class="brand"></span><span class="corner">↗</span></span><span class="face back"><span class="head"><span class="logo"></span><strong></strong></span><span class="desc"></span><span class="visit"></span></span>'
   el.querySelector('.brand').textContent=el.querySelector('strong').textContent=name
   el.querySelector('.desc').textContent=details||title+' · Gyanith 2027'
   el.querySelector('.visit').textContent=link?'Visit website ↗':'Sponsor details ↗'
   const logo=record.querySelector('img,svg')
   for(const slot of el.querySelectorAll('.logo')){
    slot.textContent=name.trim().split(/\s+/).slice(0,2).map(s=>s[0]).join('')
    if(!logo)continue
    const copy=logo.cloneNode(true)
    if(copy.tagName==='IMG'){
     if(copy.dataset.asset)copy.src='/images/'+encodeURIComponent(copy.dataset.asset)+'?v='+encodeURIComponent(copy.dataset.revision||'')
     copy.alt='';copy.draggable=false
     copy.onerror=()=>copy.remove()
    }
    slot.append(copy)
   }
   // Engraved contour lines, with a different phase for each company.
   const wave=document.createElementNS('http://www.w3.org/2000/svg','svg')
   wave.setAttribute('viewBox','0 0 400 250')
   wave.setAttribute('preserveAspectRatio','none')
   for(let j=0;j<52;j++){
    const path=document.createElementNS(wave.namespaceURI,'path')
    const phase=(n+index)%3
    path.setAttribute('d','M-20 '+(155+j*3)+' C 145 '+(-160+j*9+phase*60)+' 240 '+(350-j*4)+' 440 '+(-80+j*4+phase*26))
    wave.append(path)
   }
   el.querySelector('.lines').append(wave)
   return el
  }
  const chips=records.map(card)
  let w=0,cw=0,pitch=0,offset=0,speed=0,frame=0,last=0,visible=false
  let compact=false,paused=media.matches,drag=null,block=false,hover=false,focus=false
  let elapsed=0,manual=false,slots=[]
  const mod=(n,m)=>((n%m)+m)%m
  const particles=Array.from({length:620},()=>({y:Math.random(),vx:Math.random()*.8+.2,vy:Math.random()-.5,life:Math.random(),decay:Math.random()*.02+.005,radius:Math.random()*.6+.4}))
  function measure(){
   w=scene.clientWidth
   if(!w)return
   compact=w<790||count===1
   cw=Math.min(400,w-24)
   pitch=cw+Math.min(60,w*.04)
   canvas.width=w;canvas.height=300
   scene.style.setProperty('--cw',cw+'px')
   const total=compact?count:Math.ceil((Math.ceil(w/pitch)+2)/count)*count
   if(slots.length!==total){
    slots=Array.from({length:total},(_,i)=>i<count?chips[i]:card(records[i%count],i%count))
    track.replaceChildren(...slots)
   }
   render(0)
  }
  function render(dt){
   if(!w||!slots.length)return
   const moving=!paused&&!hover&&!focus&&!drag
   if(moving){
    elapsed+=dt
    speed*=Math.pow(.95,dt*60)
    if(!compact)offset+=(speed-32)*dt/pitch
    else if(elapsed>=7){elapsed=0;offset-=1}
   }
   // A small display needs a moving scan line, otherwise half the copy
   // would have passed off screen before the rest became visible.
   const progress=compact?Math.max(0,Math.min(1,(elapsed-.7)/2.6)):0
   const beam=w/2+(compact?(progress-.5)*(cw+16):0)
   scene.style.setProperty('--scan',beam+'px')
   scene.toggleAttribute('data-static',paused||focus||manual)
   let scanning=false
   for(let i=0;i<slots.length;i++){
    const el=slots[i]
    let pos=mod(i+offset+slots.length/2,slots.length)-slots.length/2
    if(compact&&!drag)pos=Math.round(pos)
    const x=w/2+pos*pitch-cw/2
    const shown=compact?Math.abs(pos)<.6:x+cw>0&&x<w
    el.hidden=!shown
    if(!shown)continue
    el.tabIndex=i<count?0:-1
    el.style.transform='translate3d('+x+'px,0,0)'
    const edge=Math.min(cw,Math.max(0,beam-x))
    el.style.setProperty('--cut',edge+'px')
    if(edge>0&&edge<cw)scanning=true
   }
   scene.toggleAttribute('data-cross',scanning)
   if(ctx){
    ctx.clearRect(0,0,w,300)
    if(paused||focus||manual)return
    ctx.fillStyle='white'
    for(let i=0;i<(scanning?620:135);i++){
     const p=particles[i]
     p.life-=p.decay*dt*60
     if(p.life<0)p.life=1
     const age=(1-p.life)/p.decay
     ctx.globalAlpha=.9*p.life
     const x=beam+age*p.vx,y=20+p.y*260+p.vy*age
     ctx.fillRect(x,y,p.radius*1.6,p.radius*1.6)
    }
   }
  }
  function animate(now){
   frame=0
   const dt=Math.min(.065,(now-last)/1000);last=now
   render(dt);run()
  }
  function run(){
   if(!frame&&visible&&!paused&&!focus&&!hover&&!drag&&!document.hidden)
    frame=requestAnimationFrame(animate)
  }
  function step(n){
   offset=Math.round(offset)-n;elapsed=0;speed=0;manual=paused
   render(0);run()
  }
  function sync(){
   toggle.textContent=paused?'▷':'Ⅱ'
   toggle.setAttribute('aria-label',paused?'Play stream':'Pause stream')
   if(paused)offset=Math.round(offset)
   manual=false;render(0);run()
  }
  prev.onclick=()=>step(-1);next.onclick=()=>step(1)
  toggle.onclick=()=>{paused=!paused;sync()}
  if(count===1){prev.hidden=true;next.hidden=true}
  media.addEventListener('change',()=>{paused=media.matches;sync()},opt)
  track.addEventListener('pointerover',e=>{if(e.pointerType==='mouse'&&e.target.closest('.card')&&!drag)hover=true},opt)
  track.addEventListener('pointerout',e=>{if(!e.relatedTarget?.closest?.('.card')){hover=false;run()}},opt)
  track.addEventListener('focusin',e=>{
   if(!e.target.matches(':focus-visible'))return
   focus=true;offset=-slots.indexOf(e.target);render(0)
  },opt)
  track.addEventListener('focusout',()=>{focus=false;run()},opt)
  scene.addEventListener('pointerdown',e=>{
   if(e.button!==0||!e.isPrimary)return
   block=false;drag={id:e.pointerId,x:e.clientX,offset,time:e.timeStamp}
  },opt)
  scene.addEventListener('pointermove',e=>{
   if(e.pointerId!==drag?.id)return
   const dx=e.clientX-drag.x
   if(!block&&Math.abs(dx)<7)return
   block=true;scene.setPointerCapture(e.pointerId)
   offset=drag.offset+dx/pitch
   speed=Math.max(-650,Math.min(650,1000*dx/Math.max(40,e.timeStamp-drag.time)))
   render(0)
  },opt)
  function release(e){
   if(e.pointerId!==drag?.id)return
   if(block&&(paused||compact)){
    const dx=e.clientX-drag.x
    offset=Math.round(drag.offset)+(Math.abs(dx)>35?Math.sign(dx):0)
    elapsed=0
   }
   drag=null;hover=false;render(0);run()
  }
  window.addEventListener('pointerup',release,opt)
  scene.addEventListener('pointercancel',release,opt)
  scene.addEventListener('click',e=>{if(block&&e.detail){e.preventDefault();e.stopImmediatePropagation()}},{capture:true,signal:events.signal})
  const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;run()})
  const ro=new ResizeObserver(measure)
  io.observe(scene);ro.observe(scene)
  document.addEventListener('visibilitychange',run,opt)
  sync()
  this.dispose=()=>{events.abort();io.disconnect();ro.disconnect();cancelAnimationFrame(frame)}
 }
 disconnectedCallback(){this.dispose?.()}
}
customElements.define('gy-stream',ScannerCardStream)
