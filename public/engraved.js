const layers=["/pass-lines-0.webp","","/pass-lines-2.webp"]
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;') .replaceAll('<','&lt;').replaceAll('>','&gt;')
const rep=(n,fn)=>Array.from({length:n},(_,j)=>fn(j)).join('')
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
const glyph={
 E:'M0 0H33V14H12V43H29V56H12V86H33V100H0Z',
 X:'M0 0H13L19 34L25 0H38L27 49L38 100H25L19 64L13 100H0L11 50Z',
 P:'M0 0H30L36 6V54L30 60H13V100H0ZM13 14V46H23V14Z',
 L:'M0 0H13V86H33V100H0Z',
 O:'M6 0H31L37 6V94L31 100H6L0 94V6ZM13 14V86H24V14Z',
 R:'M0 0H31L37 6V43L32 49L37 55V100H24V58L22 56H13V100H0ZM13 14V42H24V14Z',
 M:'M0 0H16L24 52L32 0H48V100H36V40L28 85H20L12 40V100H0Z',
 A:'M0 100L11 0H29L40 100H27L25 81H15L13 100ZM16 68H24L20 25Z',
 K:'M0 0H13V42L25 0H39L24 47L40 100H26L15 59L13 64V100H0Z',
 C:'M6 0H31L37 6V36H24V14H13V86H24V64H37V94L31 100H6L0 94V6Z',
 S:'M6 0H31L37 6V33H24V14H13V37L37 54V94L31 100H6L0 94V67H13V86H24V62L0 45V6Z'
}
function letters(s){
 let x=0,paths=''
 for(let ch of s.toUpperCase()){
 if(ch===' '){x+=14;continue}
 paths+='<path transform="translate('+x+' 0)" d="'+glyph[ch]+'"/>'
 x+=({E:33,L:33,M:48,A:40,K:40,X:38}[ch]||37)+4
 }
 return '<svg class="type" aria-hidden="true" fill="currentColor" fill-rule="evenodd" viewBox="0 0 '+(x-4)+' 100" preserveAspectRatio="none">'+paths+'</svg>'
}
function print(canvas,i,paint){
 const ctx=canvas.getContext('2d',{willReadFrequently:true}),W=960,H=360
 canvas.width=W;canvas.height=H
 let seed=paint?Math.floor(Math.random()*100000):1234
 const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),j=n=>(r()-.5)*n
 const {sin,cos,PI}=Math
 const red=i===1?'#d22128':i===2?'#9e2413':'#c51011'
 function dot(x,y,a){ctx.beginPath();ctx.arc(x,y,a,0,2*PI);ctx.fill()}
 function line(d,w,c){ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke(new Path2D(d))}
 ctx.fillStyle=red
 function stroke(x,y,X,Y,w){
 const dx=X-x,dy=Y-y,len=Math.hypot(dx,dy),ang=Math.atan2(dy,dx)
 ctx.save();ctx.translate(x+j(9),y+j(8));ctx.rotate(ang+j(.05))
 for(let k=0;k<100;k++){
 const off=j(w),start=r()*.14,end=1-r()*.09
 ctx.beginPath()
 for(let a=0;a<=50;a++){let t=start+(end-start)*a/50;ctx.lineTo(t*len,off*Math.pow(sin(t*PI),.65)+sin(t*5)*w*.085+j(1.35))}
 ctx.strokeStyle=red;ctx.lineWidth=r()*1.95+.32;ctx.globalAlpha=.16+r()*.55;ctx.stroke()
 }
 ctx.restore()
 }
 function flower(x,y,size){
 ctx.save();ctx.translate(x,y);ctx.scale(size,size);ctx.rotate(j(1))
 for(let a=0;a<11;a++){ctx.rotate(2*PI/11);ctx.globalAlpha=.72;ctx.fill(new Path2D('M0 -5Q-8 -13 0 -24Q8 -13 0 -5'));line('M0 -7L0 -20',.7,'#531219')}
 ctx.globalAlpha=1;dot(0,0,5);ctx.restore()
 }
 function vine(x,y,R,phase){
 let prev,point
 for(let n=0;n<145;n++){
 let t=n/144,angle=phase+t*PI*2.83,rad=R*(1-t)**1.5
 point=[x+rad*cos(angle),y+rad*sin(angle)]
 if(prev){
 ctx.beginPath();ctx.moveTo(...prev);ctx.lineTo(...point);ctx.lineCap='round';ctx.lineWidth=1+6*(1-t);ctx.strokeStyle=red;ctx.stroke()
 if(n%14===2&&n<90){
 ctx.save();ctx.translate(...point);ctx.rotate(angle-.49+j(.3));ctx.scale(1-t,1-t);ctx.globalAlpha=.64;ctx.fill(new Path2D('M0 0Q12 -13 45 0Q15 13 0 0'));line('M1 0L41 0',1,'#601418');ctx.restore()
 }}
 prev=point
 }
 dot(x,y,3)
 }
 if(i===1){
 for(let side of [1,-1])for(let dir of [1,-1]){
 ctx.save();ctx.translate(side<0?W:0,dir<0?H:0);ctx.scale(side,dir)
 vine(118,94,79,.48);vine(246,49,47,2.2)
 line('M30 180Q152 141 210 214T360 332',1.3,red)
 line('M110 9Q179 103 216 27T384 27',1.4,red)
 flower(57,180,1);flower(193,180,1.17);flower(205,23,.8);flower(400,14,.48)
 ctx.restore()
 }
 }else{
 if(i===0){
 for(let [x,y,w,h] of [[83,166,43,86],[236,209,74,99],[345,143,28,98]]){
 ctx.save();ctx.translate(x+j(16),y);ctx.rotate(j(.8));ctx.beginPath()
 for(let a=0;a<160;a++){let t=a*PI/80,l=1+j(.09)+.15*sin(t*5)+.07*cos(8*t);ctx.lineTo(w*cos(t)*l,h*sin(t)*l)}
 ctx.closePath();ctx.globalAlpha=.9;ctx.fill();ctx.restore()}
 stroke(-40,327,358,219,25);stroke(106,400,169,130,27);stroke(55,78,307,295,19);stroke(142,83,349,128,14);stroke(231,31,297,316,14);stroke(462,300,550,48,30);stroke(422,97,568,217,24)
 }else{
 for(let n=0;n<14;n++){ctx.save();ctx.translate(245,168);ctx.rotate(-.35+j(.08));ctx.beginPath();ctx.ellipse(0,0,198+j(20),100+j(12),0,0,PI*2);ctx.strokeStyle=red;ctx.lineWidth=r()*3;ctx.globalAlpha=.64;ctx.stroke();ctx.restore()}
 stroke(42,320,413,21,30);stroke(171,16,323,335,19);stroke(64,97,539,239,15);stroke(58,207,466,88,24)
 }
 for(let [x,y] of [[167,214],[276,242],[493,185],[531,173]]){
 x+=j(24);y+=j(22);let l=r()*78+61
 ctx.beginPath();ctx.moveTo(x-6,y);ctx.lineTo(x,y+l);ctx.lineTo(x+4,y);ctx.fill();dot(x,y+l,3.6)
 }}
 for(let a=0;a<1000;a++){ctx.globalAlpha=r()*.86;dot(r()*(i===1?960:630),r()*360,.12+r()**12*1.65)}
}
const trim=()=>'<svg class="engrave" viewBox="0 0 960 360" preserveAspectRatio="none" aria-hidden="true">'+[5,9].map(m=>'<path d="M35 '+m+'H925Q930 30 '+(960-m)+' 35V325Q930 330 925 '+(360-m)+'H35Q30 330 '+m+' 325V35Q30 30 35 '+m+'Z"/>').join('')+'</svg>'
function animateCard(el,i){
 const b=el.querySelector('.turn'),ink=b.querySelector('.ink'),limit=480
 let press=null
 print(ink,i,true)
 function flipCard(){
  const on=b.getAttribute('aria-pressed')==='true'
  b.setAttribute('aria-pressed',String(!on))
  b.querySelector('.front').setAttribute('aria-hidden',String(!on))
  b.querySelector('.back').setAttribute('aria-hidden',String(on))
  print(ink,i,true)
  if(!reduced.matches)ink.animate([{opacity:.08},{opacity:1}],{duration:260,delay:on?120:0,fill:'backwards'})
 }
 function begin(id,time,x,y){
  if(press)return
  press={id,time,x,y}
  el.classList.add('inhale')
 }
 function release(){
  press=null
  el.classList.remove('inhale')
 }
 function finish(e){
  const tap=e.timeStamp-press.time<limit
  release()
  if(tap)flipCard()
 }
 function moved(e){
  return Math.hypot(e.clientX-press.x,e.clientY-press.y)>(e.pointerType==='mouse'?18:24)
 }
 b.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||press)return
  begin(e.pointerId,e.timeStamp,e.clientX,e.clientY)
  b.setPointerCapture(e.pointerId)
 }
 b.onpointermove=e=>{if(press?.id===e.pointerId&&moved(e))release()}
 b.onpointerup=e=>{
  if(press?.id!==e.pointerId)return
  if(moved(e)){release();return}
  finish(e)
 }
 b.onpointercancel=b.onlostpointercapture=e=>{if(press?.id===e.pointerId)release()}
 b.onkeydown=e=>{
  if(e.key===' '){
   e.preventDefault()
   if(!e.repeat)begin('space',e.timeStamp)
  }else if(e.key==='Enter'&&e.repeat)e.preventDefault()
 }
 b.onkeyup=e=>{if(e.key===' '&&press?.id==='space'){e.preventDefault();finish(e)}}
 b.onblur=release
 b.oncontextmenu=e=>e.preventDefault()
 // Pointer releases already handle taps. Native keyboard and assistive clicks have zero detail.
 b.onclick=e=>{if(e.detail===0&&!press)flipCard()}
 el.onpointermove=e=>{
  if(press||e.pointerType!=='mouse'||reduced.matches)return
  const rect=el.getBoundingClientRect()
  el.style.setProperty('--rx',(0.5-(e.clientY-rect.top)/rect.height)*7+'deg')
  el.style.setProperty('--ry',((e.clientX-rect.left)/rect.width-.5)*8+'deg')
 }
 el.onpointerleave=()=>{el.style.removeProperty('--rx');el.style.removeProperty('--ry')}
}


const flip='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 11a9 9 0 1 1 3 8M3 4v8h8"/></svg>'

export function mount(grid){
 if(!grid.isConnected)return
 const cards=Array.from(grid.querySelectorAll('.plan'))
 const data=cards.map(card=>({
  title:card.querySelector('h3').textContent,
  price:esc(card.querySelector('b').textContent),
  details:card.querySelector('p').textContent,
  events:Array.from(card.querySelectorAll('li'),li=>li.textContent),
  available:!!card.querySelector('.action')
 }))
 const host=document.createElement('gy-passes'),root=host.attachShadow({mode:'open'})
 const sheet=document.createElement('link'),list=document.createElement('div')
 sheet.rel='stylesheet'
 sheet.href='/engraved.css?v=reg27-lens1'
 list.id='list'
 host.style.display='none'
 sheet.onerror=()=>{host.remove();delete grid.dataset.loading}
 sheet.onload=()=>{
  grid.style.setProperty('display','none','important')
  const show=()=>{host.style.display=grid.classList.contains('away')?'none':'block'}
  show()
  new MutationObserver(show).observe(grid,{attributes:true,attributeFilter:['class']})
 }
 root.append(sheet,list)
 grid.before(host)
 host.dispatchEvent(new Event('gy-glass',{bubbles:true}))
 list.innerHTML=data.map((p,i)=>{
 const title=esc(p.title),count=p.events.length+' event'+(p.events.length===1?'':'s')
 return '<article><button class="turn" aria-pressed="false" aria-label="Flip '+title+' pass"><span class="inner"><span class="face front">'+trim()+'' + (layers[i]?'<img class="lines" alt="" draggable="false" src="'+layers[i]+'">':'') + '<canvas class="ink"></canvas><span class="print"><span class="topline"><span>Gyanith<br>Festival ’27</span><span class="barcode"></span><span>NIT Puducherry<br>Karaikal, IN</span><span>Pass 0'+(i+1)+'<br>Admit one</span></span><span class="title">'+(/^[EXPLORMAKCS ]{1,12}$/i.test(p.title)?letters(title):'<span class="custom">'+title+'</span>')+'</span><span class="caption">GYANITH 2027 &nbsp; ✦ &nbsp; FESTIVAL PASS &nbsp; / &nbsp; ONE ENTRY PER INCLUDED EVENT</span></span></span><span class="face back" aria-hidden="true">'+trim()+'<span class="copy"><span class="info"><strong>'+title+'</strong><span class="meta">Included · '+count+'</span></span><span class="desc">'+esc(p.details)+'</span><span class="events">'+p.events.map(x=>'<span>'+esc(x)+'</span>').join('')+'</span></span><span class="bottom"><span>One QR · One entry per event</span><span class="flip">'+flip+' Back</span></span></span></span></button><div class="stub"><div class="price '+(p.price.length>9?'long':'')+'">'+p.price+'</div>'+(p.available?'<button class="book" aria-label="Book '+title+' pass">Book pass <span>↗</span></button>':'<button class="book" disabled>Sales closed</button>')+'</div></article>'
 }).join('')
 list.querySelectorAll('article').forEach(animateCard)
 list.querySelectorAll('.book').forEach((button,i)=>{
  const card=cards[i]
  const sync=()=>{
   const action=card.querySelector('.action')
   if(action?.matches('[data-pass-link],[data-try]')){
    button.textContent=action.textContent
    button.removeAttribute('aria-label')
   }
  }
  sync()
  new MutationObserver(sync).observe(card,{childList:true})
  button.onclick=()=>card.querySelector('.action')?.click()
 })
}
