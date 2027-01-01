const types=['Competition','Workshop','Gaming','Pro show']
const pages=['competitions','workshops','gaming','proshow']
const artTitles=['Line Follower','Build a Synth','Arena Finals','Robo Sumo','PCB Design','Speed Run','Code Relay','Digital Twins','Doubles','Bridge Lab','Agentic AI','Blitz']
const stamp=s=>Number.isFinite(Date.parse(s))?Date.parse(s):Infinity
const fmt=(s,options)=>new Date(s).toLocaleString('en-IN',{...options,timeZone:'Asia/Kolkata'})
const day=s=>stamp(s)===Infinity?'TBA':fmt(s,{day:'numeric',month:'short',year:'numeric'})
const clock=s=>fmt(s,{hour:'numeric',minute:'2-digit',hour12:true})
function el(tag,cls,text){
 const node=document.createElement(tag)
 node.className=cls
 if(text!=null)node.textContent=text
 return node
}
function control(label,text){
 const b=el('button','',text)
 b.type='button'
 b.setAttribute('aria-label',label)
 return b
}
function artwork(e){
 const box=el('div','tlArt')
 box.setAttribute('aria-hidden','true')
 const i=artTitles.indexOf(e.title)
 const row=i<0?[...e.title].reduce((n,c)=>n+c.charCodeAt(0),0)%4:Math.floor(i/3)
 box.style.setProperty('--col',e.category)
 box.style.setProperty('--row',row)
 if(e.category===3)box.classList.add('tlConcert')
 // The programme supplies an escaped image tag. Only copy the media URL.
 if(e.photo&&e.title!=='Secret artist'){
  const template=document.createElement('template')
  template.innerHTML=e.photo
  const source=template.content.querySelector('img')
  const url=source?.dataset.asset?'/images/'+encodeURIComponent(e.id)+'?v='+encodeURIComponent(source.dataset.revision||''):source?.getAttribute('src')
  if(url&&/^(https:\/\/|\/[^/])/i.test(url)){
   const img=new Image()
   img.alt='';img.decoding='async';img.loading='lazy';img.referrerPolicy='no-referrer'
   img.onerror=()=>img.remove()
   img.src=url;box.append(img)
  }
 }
 return box
}
function card(e,acts){
 const a=el('a','tlCard')
 a.href='/'+pages[e.category]+(e.category===3?'':'/'+encodeURIComponent(e.id))
 a.draggable=false
 if(e.category===3)a.addEventListener('click',()=>window.selectHeadliner?.(acts.indexOf(e)))
 const time=stamp(e.start)===Infinity?e.when||'Time TBA':
  fmt(e.start,{day:'numeric',month:'short'})+'  ·  '+clock(e.start)+(stamp(e.end)<Infinity?' – '+clock(e.end):'')
 const meta=el('div','tlMeta')
 meta.textContent=time+' IST'
 const foot=el('div','tlFoot')
 foot.append(el('span','',[types[e.category],e.venue].filter(Boolean).join(' · ')),el('b','','↗'))
 a.append(meta,el('h3','',e.title),artwork(e),foot)
 return a
}
export function timetable(){
 const host=document.getElementById('nightSchedule')
 if(!host||host.querySelector('.tlStage'))return
 host.ariaLabel='Festival schedule'
 const head=el('div','tlHead'),filter=el('select',''),zone=el('span','tlZone')
 filter.setAttribute('aria-label','Filter schedule by category')
 ;['All events','Competitions','Workshops','Gaming','Pro shows'].forEach((s,i)=>filter.add(new Option(s,i-1)))
 head.append(el('h2','','Schedule'),zone,filter)
 const tabs=el('nav','tlDays'),stage=el('div','tlStage'),rail=el('div','tlRail')
 tabs.setAttribute('aria-label','Festival dates')
 rail.setAttribute('role','region');rail.setAttribute('aria-label','Event timeline. Use left or right arrow keys to browse.')
 const date=el('div','tlDate')
 date.ariaHidden='true'
 const lines=el('div','tlLines')
 lines.ariaHidden='true'
 const ns='http://www.w3.org/2000/svg'
 const fan=document.createElementNS(ns,'svg')
 fan.setAttribute('width','100%')
 fan.setAttribute('height','100%')
 lines.append(fan)
 let paths=[],ticks=[],drawn=new Set()
 function rebuildLines(){
 fan.replaceChildren()
 for(const tick of ticks)tick.remove()
 paths=links.map(()=>{
  const path=document.createElementNS(ns,'path')
  path.setAttribute('stroke','#303030')
  path.setAttribute('fill','none')
  fan.append(path)
  return path
 })
 ticks=links.slice(1).map(()=>{
  const group=el('div','tlTick');group.hidden=true
  for(let i=0;i<5;i++)group.append(el('i',''))
  lines.append(group)
  return group
 })
 }
 const empty=el('p','tlEmpty')
 stage.append(lines,date,rail,empty)
 const controls=el('div','tlControls'),prev=control('Previous event','←'),next=control('Next event','→'),count=el('output','')
 controls.append(prev,count,next)
 host.replaceChildren(head,tabs,stage,controls)
 let all=[],events=[],links=[],active=-1,step=1,frame=0,signature,drag,suppress=false
 function update(){
  frame=0
  if(!links.length||!rail.clientWidth)return
  const position=Math.min(links.length-1,Math.max(0,rail.scrollLeft/step))
  const index=Math.min(links.length-1,Math.max(0,Math.round(position)))
  const half=rail.clientWidth/2, height=lines.clientHeight
  const width=links[0].offsetWidth
  const side=width*.72
  const gap=Math.max(40,Math.min(72,width*.22))
  const pitch=side+gap
  const xAt=d=>half+d*pitch+Math.max(-1,Math.min(1,d))*(width-side)/2
  const sizeAt=d=>side+(width-side)*Math.max(0,1-Math.abs(d))
  // Dates move more slowly than their cards. A date sits over its group.
  for(const mark of date.children){
   const first=Number(mark.dataset.index),last=Number(mark.dataset.end)-1
   const middle=Math.max(first,Math.min(last,position+Math.max(-1.5,Math.min(1.5,(first+last)/2-position))))
   const offset=(middle-position)*pitch*.5
   mark.style.transform='translate3d('+offset+'px,0,0) translateX(-50%)'
  }
  const moving=position
  const visible=new Set()
  const range=Math.ceil(half/pitch)+2
  for(let i=Math.max(0,index-range);i<=Math.min(index+range,links.length-1);i++){
   const d=i-position,x=xAt(d),w=sizeAt(d)
   const a=links[i]
   a.style.setProperty('--focus',Math.max(0,1-Math.abs(d)))
   a.style.setProperty('--shift',(x-half-d*step)+'px')
   // Four segments terminate beneath the moving card surface.
   const offset=i-moving
   visible.add(i)
   {
    const path=paths[i],cx=xAt(offset),reach=sizeAt(offset)*.4
    path.style.opacity=Math.max(.12,Math.min(1,1.9-Math.abs(offset)))
    path.setAttribute('d',[cx-reach,cx+reach].map(end=>
     'M'+half+' 0 L'+end+' '+height/2+' L'+half+' '+height).join(' '))
   }
   if(ticks[i]){
    const mid=(x+w/2+xAt(d+1)-sizeAt(d+1)/2)/2
    const tick=ticks[i]
    tick.hidden=false
    tick.style.transform='translate3d('+mid+'px,-50%,0) translateX(-50%)'
    tick.style.width=gap*.7+'px'
    tick.style.height=width*.2+'px'
   }
  }
  for(const i of drawn)if(!visible.has(i)){
   paths[i].removeAttribute('d')
   if(ticks[i])ticks[i].hidden=true
  }
  drawn=visible
  if(active===index&&count.dataset.id===events[index].id)return
  count.dataset.id=events[index].id
  if(links[active]&&active!==index){if(Math.abs(active-index)>5)links[active].style.setProperty('--focus',0);links[active].tabIndex=-1}
  active=index
  links[index].tabIndex=0
  const e=events[index],key=day(e.start)
  for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.dataset.date===key))
  prev.disabled=index===0;next.disabled=index===events.length-1
  count.textContent=String(index+1).padStart(2,'0')+' / '+String(events.length).padStart(2,'0')
 }
 function go(index,instant=false){
  if(!links.length)return
  const i=Math.min(links.length-1,Math.max(0,index))
  rail.scrollTo({left:i*step,behavior:instant||matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  if(instant)update()
 }
 function measure(){
  if(!rail.clientWidth||!links.length)return
  step=links[1]?links[1].parentElement.getBoundingClientRect().left-links[0].parentElement.getBoundingClientRect().left:1
  go(Math.max(0,active),true)
 }
 let measuredWidth=-1
 new ResizeObserver(()=>{
  if(measuredWidth===rail.clientWidth)return
  measuredWidth=rail.clientWidth
  measure()
 }).observe(rail)
 rail.addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(update)},{passive:true})
 prev.onclick=()=>go(active-1)
 next.onclick=()=>go(active+1)
 rail.onkeydown=ev=>{
  const i=links.indexOf(ev.target)
  const n=({ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:links.length-1})[ev.key]
  if(n==null||ev.altKey||ev.metaKey||ev.ctrlKey)return
  ev.preventDefault()
  if(links[n]){links[n].focus({preventScroll:true});go(n)}
 }
 // Touch and trackpads use native momentum. Only synthesize dragging for a mouse.
 rail.onpointerdown=ev=>{
  suppress=false
  if(ev.pointerType!=='mouse'||ev.button!==0)return
  drag={x:ev.clientX,last:ev.clientX,time:ev.timeStamp,left:rail.scrollLeft,speed:0}
 }
 rail.onpointermove=ev=>{
  if(!drag||!ev.buttons)return
  const dx=ev.clientX-drag.x
  if(!suppress&&Math.abs(dx)<5)return
  if(!suppress){rail.setPointerCapture(ev.pointerId);rail.classList.add('dragging');suppress=true}
  drag.speed=(drag.last-ev.clientX)/Math.max(1,ev.timeStamp-drag.time)
  drag.time=ev.timeStamp;drag.last=ev.clientX
  rail.scrollLeft=drag.left-dx
 }
 rail.onpointerup=rail.onpointercancel=ev=>{
  if(!drag)return
  if(suppress){
   const glide=ev.timeStamp-drag.time<90?Math.max(-step*3,Math.min(step*3,drag.speed*200)):0
   rail.classList.remove('dragging')
   go(Math.round((rail.scrollLeft+glide)/step))
   setTimeout(()=>{suppress=false},0)
  }
  drag=null
 }
 rail.addEventListener('click',ev=>{if(suppress&&ev.detail){ev.preventDefault();ev.stopPropagation()}},true)
 function populate(retain){
  const id=retain?events[active]?.id:null
  const acts=all.filter(e=>e.category===3)
  events=all.filter(e=>filter.value==='-1'||e.category===Number(filter.value))
   .sort((a,b)=>stamp(a.start)-stamp(b.start)||a.title.localeCompare(b.title))
  links=events.map(e=>card(e,acts))
  drawn.clear();rebuildLines()
  links.forEach(a=>a.tabIndex=-1)
  tabs.replaceChildren();date.replaceChildren()
  const seen=new Set()
  events.forEach((e,i)=>{
   const key=day(e.start)
   if(seen.has(key))return
   seen.add(key)
   if(date.lastChild)date.lastChild.dataset.end=i
   const mark=el('span','',key==='TBA'?'TBA':fmt(e.start,{day:'2-digit'}))
   mark.dataset.index=i;mark.dataset.end=events.length
   date.append(mark)
   const label=key==='TBA'?'Time TBA':fmt(e.start,{weekday:'short',day:'numeric',month:'short'})
   const b=control(label,label)
   b.dataset.date=key;b.onclick=()=>go(i)
   tabs.append(b)
  })
  rail.replaceChildren(...links.map(link=>{
   const slot=el('div','tlSlot')
   slot.append(link)
   return slot
  }))
  lines.hidden=controls.hidden=rail.hidden=date.hidden=!links.length
  empty.hidden=!!links.length
  empty.textContent=all.length?'No events in this category yet.':'The schedule will appear here when events are published.'
  const now=Date.now()
  const upcoming=events.findIndex(e=>stamp(e.start)>=now&&stamp(e.start)<Infinity)
  const initial=window.cityDates?.().preview?Math.min(3,Math.floor((events.length-1)/2)):
   (upcoming>0?upcoming:events.length>2?1:0)
  const restored=id==null?(retain?initial:0):events.findIndex(e=>e.id===id)
  count.removeAttribute('data-id')
  active=Math.max(0,restored)
  measure()
 }
 function refresh(){
  const feed=window.festivalProgramme?.()||[]
  const preview=window.cityDates?.().preview
  const key=JSON.stringify([feed,preview])
  if(key===signature)return
  signature=key;all=feed
  zone.textContent=preview?'Sample programme · IST':'All times in IST'
  populate(true)
 }
 filter.onchange=()=>populate(false)
 addEventListener('programme:update',()=>queueMicrotask(refresh))
 refresh()
}
