const $=id=>document.getElementById(id)
const demo=new URLSearchParams(location.search).get('preview')==='1',inTour=window.parent!==window
const gentle=matchMedia('(prefers-reduced-motion: reduce)')
let partners=[]
function update(rows){partners=rows.filter(x=>x.category===6&&['open','closed'].includes(x.state))}
if(demo)partners=['Copper Circuit','East Tide','Wave Works','Solstice Labs','Orbit Radio'].map(title=>({title}))
function travel(to){
 if(inTour)parent.postMessage({journey:'gyanith-overpass',to},location.origin)
 else location.href=({districts:'/',passes:'/tickets',proshows:'/proshow'}[to]||'/'+to)+(demo?'?preview=1':'')
}
const pulse=$('pulse'),rig=$('rig'),lights=$('lights'),light=lights.getContext('2d'),aud=$('audience'),people=aud.getContext('2d');
const towers=[...pulse.querySelectorAll('.tower')],stageURL='/pulse-stage.webp',examplePhoto='/demo-act.webp';
let requestSequence=0;
let previousBill='',acts=[],band=0,notice='',stageClock=0,paused=gentle.matches,lastStage=0,hostIndex=-1,stageTick=0,lastLoad=0;
const fallback={title:'The Pulse',schedule:'Artists coming soon'};
const makeTime=a=>a.start&&Number.isFinite(Date.parse(a.start))?new Date(a.start).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})+' IST':a.schedule;
function logo(row){
 if(row.asset && row.id)return '/images/'+encodeURIComponent(row.id)+'?v='+encodeURIComponent(row.asset);
 if(/^https:\/\//i.test(row.photo||''))return row.photo;
 return ''
}
function sponsorBand(){
 const i=partners.length?Math.floor(stageClock/3.8)%partners.length:-1;
 if(hostIndex===i)return;hostIndex=i;
 const s=partners[i],el=$('presented');el.replaceChildren();
 if(s&&logo(s)){const img=document.createElement('img');img.alt='';img.referrerPolicy='no-referrer';img.onerror=()=>img.remove();img.src=logo(s);el.append(img)}
 const title=document.createElement('span');title.textContent=s?(demo?'DEMO  /  ':'')+s.title:'GYANITH  /  2027';el.append(title)
}
function setAct(n){
 band=acts.length?(n+acts.length)%acts.length:0;
 const a=acts[band]||fallback,secret=a.title==='Secret artist';
 $('actTag').textContent=(demo?'Sample act':'Pro Shows')+'    /    '+(a.genre||a.format||'Live');
 $('actName').textContent=secret?'To be revealed':a.title;
 $('actWhen').textContent=[makeTime(a),String(a.venue||'').split(' [pin:')[0]].filter(Boolean).join('  ·  ');
 const linked=a.details?.match(/\n\[show-image:(https:\/\/[^\s\]]+)\]$/)?.[1]
 const src=secret?'':demo?[examplePhoto,'/art-924a9964c74f.webp','/gallery26.jpg'][band]:logo(a)||linked||''
 for(const photo of [$('backPhoto'),$('actPhoto')]){
  if(photo.getAttribute('src')===src&&photo.naturalWidth)continue
  photo.hidden=true
  photo.onerror=()=>{photo.hidden=true}
  photo.onload=()=>{photo.hidden=false}
  if(src)photo.src=src
  else photo.removeAttribute('src')
 }
 $('count').textContent=acts.length?(band+1)+' / '+acts.length:'TBA'
 $('prevAct').disabled=$('nextAct').disabled=acts.length<2
 $('segments').replaceChildren(...acts.map((_,i)=>{
  const dot=document.createElement('i')
  dot.classList.toggle('active',i===band)
  return dot
 }))
 $('segments').parentElement.hidden=acts.length<2
 fitArtist()
 if(!paused)$('artist').animate([{opacity:0,translate:'0 8px'},{opacity:1,translate:'0 0'}],{duration:450})
}
function fitArtist(){
 const heading=$('actName'),artist=$('artist')
 heading.style.fontSize=''
 const max=matchMedia('(max-aspect-ratio:6/5)').matches?rig.getBoundingClientRect().top-$('mast').getBoundingClientRect().bottom-12:rig.clientHeight*.31
 let size=parseFloat(getComputedStyle(heading).fontSize)
 while(artist.offsetHeight>max&&size>15){size-=2;heading.style.fontSize=size+'px'}
}
function stageRows(rows,msg){
 const bill=JSON.stringify([rows,msg]);if(previousBill===bill)return;previousBill=bill
 const id=acts[band]?.id;
 acts=rows;notice=msg;
 const names=acts.map(x=>x.title==='Secret artist'?'Artist reveal coming soon':x.title);
 const line=['GYANITH 2027','THE PULSE',...names,notice].filter(Boolean).join('    ✦    ')+'    ✦    ';
 $('crawl').replaceChildren();
 for(let j=0;j<2;j++){
  const el=document.createElement('span');el.style.whiteSpace='pre';el.textContent=line.repeat(Math.max(1,Math.ceil(85/line.length)));$('crawl').append(el)
 }
 hostIndex=-2;sponsorBand();setAct(Math.max(0,acts.findIndex(x=>x.id===id)));
}
async function getArtists(){
 const seq=++requestSequence;
 if(demo){
  stageRows(['Amplified','Afterglow','Last Light'].map((title,i)=>({title,id:i,schedule:['7:00 PM','8:30 PM','10:00 PM'][i],venue:'Science parking',genre:['Live guitars','Electronic set','The encore'][i]})),'');return
 }
 try{
  const response=await fetch('/api/events?view=pulse',{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(6000)});
  if(!response.ok)throw Error();
  const feed=await response.json();if(seq!==requestSequence)return;
  update(feed.content);
  const published=x=>['closed','open'].includes(x.state);
  const rows=feed.events.filter(x=>x.category===3&&published(x)).sort((a,b)=>String(a.start||'').localeCompare(String(b.start||'')));
  const headlines=feed.content.filter(x=>x.category===4&&published(x)).map(x=>x.title).slice(0,3).join('    ✦    ');
  stageRows(rows,headlines)
 }catch{if(seq===requestSequence)stageRows([],'')}
}
function fade(v){v=Math.min(1,Math.max(0,v));return v*v*(3-2*v)}
function flare(c,x,y,r,col,a){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 for(const [pos,v] of [[0,1],[.08,.8],[.18,.26],[.5,.08],[1,0]])g.addColorStop(pos,'rgba('+col+','+v*a+')');
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
function beam(x,y,endX,endY,col,power){
 if(power<=0)return;
 const h=Math.hypot(endX-x,endY-y);
 light.save();light.translate(x,y);light.rotate(Math.atan2(y-endY,x-endX)+Math.PI/2);
 const grad=light.createLinearGradient(0,0,0,h);
 grad.addColorStop(0,'rgba('+col+',.18)');grad.addColorStop(.3,'rgba('+col+',.048)');grad.addColorStop(1,'rgba('+col+',.008)');
 light.globalAlpha=power;light.fillStyle=grad;
 for(let j=1;j<=7;j++){
  const w=9+j*10;light.beginPath();light.moveTo(-5,0);light.lineTo(-w,h);light.lineTo(w,h);light.lineTo(5,0);light.fill()
 }
 light.restore();flare(light,x,y,86,col,power);flare(light,x,y,19,'255,255,240',power)
}
const flakes=Array.from({length:245},()=>[Math.random(),Math.random(),Math.random()]);
function crowd(t,amount){
 const w=aud.width,h=aud.height;
 people.clearRect(0,0,w,h);
 people.globalCompositeOperation='lighter';
 for(const [u,v,z] of flakes){
  const depth=.4+z*2.2;
  const x=u*w+Math.sin(t*.8+u*31)*depth*11,y=((v+t*.042*depth)%1)*h;
  const alpha=(.42+.34*Math.sin(z*325+t*2))*(1-amount*.65);
  flare(people,x,y,depth*w*.0028,'188,228,255',alpha)
 }
 people.globalCompositeOperation='source-over';
 people.save();people.globalAlpha=amount;
 // Wrist, palm and articulated fingers in the dark foreground.
 for(let j=0;j<14;j++){
  const depth=.4+.36*(.5+.5*Math.sin(j*5.4));
  const x=(j+.4+.31*Math.sin(j*5))*w/14,y=h+9+Math.sin(j*6.1+t*3)*h*.018;
  const s=Math.min(w/1460,h/860)*depth;
  people.save();people.translate(x,y);people.scale(s,s);
  people.rotate(.31*Math.sin(t*1.8+j*8)+.08*Math.sin(5*t+j));
  const len=130+32*Math.sin(t*2.8+j);
  people.fillStyle='#030612';people.shadowColor=j%2?'#532816':'#123154';people.shadowBlur=1.8;people.shadowOffsetX=1;
  people.beginPath();people.moveTo(-26,6);people.lineTo(-13,-len);people.lineTo(12,-len);people.lineTo(23,6);people.fill();
  people.translate(0,-len);people.rotate(.21*Math.sin(t*3+j));
  people.fillStyle='#090c17';people.beginPath();people.ellipse(0,-16,18,27,0,0,Math.PI*2);people.fill();
  people.lineCap='round';people.strokeStyle='#080b15';
  for(let k=0;k<5;k++){
   const curled=(j%3===1&&(k===2||k===3))||(j%3===2&&k!==1);
   const a=[-.94,-.26,-.045,.17,.4][k]+.05*Math.sin(t+k);
   let xx=[-12,-13,-4,5,13][k],yy=k?-32:-14;
   people.lineWidth=k?7:10;people.beginPath();people.moveTo(xx,yy);
   for(let part=0;part<3;part++){
    const b=a+(curled?part*1.56:part*.04),l=[9,12,14,12,9][k]*(curled?.65:1);
    xx+=Math.sin(b)*l;yy-=Math.cos(b)*l;people.lineTo(xx,yy)
   }
   people.stroke()
  }
  people.fillStyle=j%2?'#a25027':'#245c94';people.fillRect(-13,6,26,5);
  people.restore()
 }
 people.restore()
}
function drawPulse(t){
 const open=fade((t-.75)/2.35),live=fade((t-2.1)/1.55);
 const beat=Math.pow(.5+.5*Math.cos(t*2*Math.PI*1.9),10);
 $('venue').style.opacity=open*(.88+beat*.1);
 $('artist').style.opacity=paused?1:.55+.45*live;
 $('led').style.opacity=live;$('led').style.clipPath='inset('+((1-live)*50)+'% 0)';
 $('ribbon').style.opacity=fade((t-1.65)/1.2);
 for(const el of towers){el.style.opacity=open;el.style.transform='scale('+(1+.042*beat)+')';el.style.filter='brightness('+(1+beat*.58)+')'}
 const width=$('crawl').offsetWidth/2;
 $('crawl').style.transform='translateX(-'+(t*rig.offsetWidth*.041%(width||1))+'px)';
 sponsorBand();
 light.clearRect(0,0,1672,941);light.globalCompositeOperation='lighter';
 for(let i=0;i<10;i++){
  const x=[358,430,538,679,780,880,1027,1137,1244,1310][i];
  const col=i%3?'119,193,255':'255,151,65';
  const a=fade((t-.45-Math.abs(i-4.5)*.26)/.6);
  const target=x+(i<5?-1:1)*(220+225*Math.sin(t*.8+i*.54));
  beam(x,170,target,813,col,a*(.56+.15*beat));
  flare(light,x,143,83,'255,148,47',a*(.55+.27*beat));
 }
 for(let k=0;k<6;k++){
  const x=[335,412,477,1199,1272,1352][k];
  beam(x,717,x+(k<3?-1:1)*(120+255*Math.sin(t*.69+k*.53)),42,'255,147,65',live*.78);
  flare(light,x,710,133,'255,153,61',live*(.5+.4*beat))
 }
 crowd(t,live)
}
function resizeStage(){
 aud.width=Math.min(1920,innerWidth*devicePixelRatio);aud.height=aud.width*innerHeight/innerWidth;
 if(!pulse.hidden){fitArtist();drawPulse(stageClock)}
}
function runStage(now){
 if(pulse.hidden)return;
 if(!paused&&now-lastStage>=30){
  stageClock+=Math.min(.07,(now-lastStage)/1000);lastStage=now;drawPulse(stageClock)
 }
 if(now-lastLoad>6000&&!demo&&!document.hidden){lastLoad=now;getArtists()}
 stageTick=requestAnimationFrame(runStage)
}
function showStage(){
 
 pulse.hidden=false;

 $('venue').src=stageURL;rig.style.setProperty('--plate','url("'+stageURL+'")');
 stageClock=paused?5:0;lastStage=lastLoad=performance.now();
 $('soundMotion').setAttribute('aria-label',paused?'Play effects':'Pause effects');
 resizeStage();getArtists();cancelAnimationFrame(stageTick);stageTick=requestAnimationFrame(runStage);$('toBridge').focus()
}
function hideStage(){travel('districts')}
$('soundMotion').onclick=()=>{paused=!paused;if(paused&&stageClock<4){stageClock=5;drawPulse(5)}$('soundMotion').setAttribute('aria-label',paused?'Play effects':'Pause effects')};
$('toBridge').onclick=hideStage;
$('prevAct').onclick=()=>setAct(band-1);$('nextAct').onclick=()=>setAct(band+1);

$('afterParty').onclick=()=>travel('about');
for(const b of document.querySelectorAll('[data-go]'))b.onclick=()=>travel(b.dataset.go);
window.addEventListener('resize',resizeStage);
window.addEventListener('keydown',e=>{
 if(pulse.hidden)return;
 if(e.key==='Escape')hideStage();
 if(e.key==='ArrowRight')setAct(band+1);
 if(e.key==='ArrowLeft')setAct(band-1)
});


if(!demo&&'BroadcastChannel' in window){
 const channel=new BroadcastChannel('gyanith-catalogue');channel.onmessage=()=>getArtists()
}
const stageOpened=performance.now()
let lastWheel=stageOpened
window.addEventListener('wheel',e=>{
 const now=performance.now(),diff=now-lastWheel;lastWheel=now
 if(!paused&&now-stageOpened<600)return
 if(!e.ctrlKey&&diff>250&&Math.abs(e.deltaY)>3)travel(e.deltaY>0?'about':'districts')
},{passive:true})
window.addEventListener('keydown',e=>{
 if((paused||performance.now()-stageOpened>=600)&&(e.key==='ArrowDown'||e.key==='PageDown'))travel('about')
 if(e.key==='ArrowUp'||e.key==='PageUp')travel('districts')
})
let touchStart
window.addEventListener('touchstart',e=>{
 touchStart=e.touches.length===1?e.touches[0]:null
},{passive:true})
window.addEventListener('touchend',e=>{
 if(!touchStart||e.touches.length)return
 const dx=touchStart.clientX-e.changedTouches[0].clientX
 const dy=touchStart.clientY-e.changedTouches[0].clientY
 touchStart=null
 if(Math.abs(dx)>Math.abs(dy)){
  if(Math.abs(dx)>42&&acts.length>1)setAct(band+Math.sign(dx))
  return
 }
 if((paused||performance.now()-stageOpened>=600)&&Math.abs(dy)>60)travel(dy>0?'about':'districts')
},{passive:true})
showStage()
document.fonts.ready.then(fitArtist)
