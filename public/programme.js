import {coast} from './coast.js?v=light19'
const categories=['competitions','workshops','gaming','discover']
const titles=['Competitions','Workshops','Games','Events']
const labels=['Competition','Workshop','Game']
const accent=['#ff9764','#74d6ff','#c39aff','#ffc989']
const slogans=['Think. Build. Compete.','Learn. Build. Experiment.','Team up. Play. Win.','Discover. Enter. Compete.']
const svg={
 search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
 filter:'<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>',
 cart:'<path d="M2 3h3l3 13h11l3-9H6"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>',
 star:'<path d="M6 4q0-1 1-1h10q1 0 1 1v17l-6-4-6 4z"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
 back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
 close:'<path d="m5 5 14 14M5 19 19 5"/>'
}
const icon=name=>`<svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" fill="none">${svg[name]}</svg>`
const esc=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const money=n=>n?'₹'+(n/100).toLocaleString('en-IN'):'Free'
const valid=s=>Number.isFinite(Date.parse(s))
const when=(s,time=false)=>valid(s)?new Date(s).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',...(time?{hour:'numeric',minute:'2-digit'}:{day:'numeric',month:'short'})}):''
const duration=e=>{
 const m=Math.round((Date.parse(e.end)-Date.parse(e.start))/60000)
 return m>0?[m>=60?Math.floor(m/60)+'h':'',m%60?m%60+'m':''].filter(Boolean).join(' '):''
}
const schedule=e=>valid(e.start)?when(e.start)+' · '+when(e.start,true):e.schedule||'Time TBA'
const active=e=>!!e&&(e.sample||e.state==='open'&&!(Date.parse(e.deadline)<=Date.now()))
const cost=e=>e.state==='archive'?'Archive':(e.regularFee?`<del>${money(e.regularFee)}</del> `:'')+money(e.fee)
const images=['Line Follower','Build a Synth','Arena Finals','Robo Sumo','PCB Design','Speed Run','Code Relay','Digital Twins','Doubles','Bridge Lab','Agentic AI','Blitz']
function art(e){
 let n=images.indexOf(e.title)
 if(n<0){
  const rules=[[/line|race|car/i,/sumo|war|fight/i,/code|program|hack/i,/bridge|civil|tower/i],[/audio|music|synth/i,/electro|chip|pcb/i,/model|simulation|design/i,/ai|machine|data/i],[/squad|team|arena/i,/speed|race|circuit/i,/pool|billiard|snooker/i,/chess|blitz/i]]
  const row=rules[e.category].findIndex(x=>x.test(e.title))
  n=(row<0?[...e.title].reduce((a,b)=>a+b.charCodeAt(0),0)%4:row)*3+e.category
 }
 const url=e.asset?'/images/'+encodeURIComponent(e.id)+'?v='+encodeURIComponent(e.asset):/^https:\/\//i.test(e.photo||'')?e.photo:''
 return `<div class="art"><div class="sprite" style="--col:${n%3};--row:${Math.floor(n/3)}"></div>${url?`<img alt="" loading="lazy" referrerpolicy="no-referrer" src="${esc(url)}">`:''}</div>`
}
const read=k=>{try{const a=JSON.parse(localStorage.getItem(k)||'[]');return Array.isArray(a)?a:[]}catch{return []}}
const states=new Map()
let live
const defaults=()=>({text:'',fee:'',format:'',dept:'',sort:'',status:'',y:0})
let lastRoute=''
function snapshot(){
 if(!live)return
 const {m,root}=live
 if(m.id||!root.querySelector('.results'))return
 live.state.y=scrollY
}
window.addEventListener('scroll',snapshot,{passive:true})
class Directory extends HTMLElement{
 disconnectedCallback(){this.stopLights?.();this.stopLights=null;this.stopGlass?.();this.stopGlass=null;if(live?.host===this)live=null}
}
if(!customElements.get('gy-directory'))customElements.define('gy-directory',Directory)
export function mount(host,m){
 const root=host.shadowRoot||host.attachShadow({mode:'open'})
 if(!host.stopGlass)host.dispatchEvent(new Event('gy-glass',{bubbles:true}))
 const index=categories.indexOf(m.route)
 if(!states.has(m.route))states.set(m.route,defaults())
 const path=m.route+'/'+m.id
 const switchY=live?.host===host && !m.id && !live.m.id && live.m.route!==m.route ? live.switchY : undefined
 const keep=live?.host===host&&lastRoute===path
 const tab=keep?live.tab:'About'
 const state=states.get(m.route)
 const cartKey='gy27:cart:'+(m.preview?'preview':'live')
 const ctx={host,m,root,index,tab,state,cartKey,cart:read(cartKey),confirm:null,action:''}
 live?.controls.abort()
 ctx.controls=new AbortController();ctx.signal=ctx.controls.signal
 live=ctx
 const restore=!m.id&&lastRoute.startsWith(m.route+'/')&&!keep
 lastRoute=path
 const opened=keep&&root.querySelector('dialog[open]')?.dataset.panel
 const focus=keep&&root.activeElement?.id
 const cursor=focus==='query'?root.activeElement.selectionStart:0
 if(!root.querySelector('link')){
  const link=document.createElement('link');link.rel='stylesheet';link.href='/programme.css?v=speed1'
  const placeholders=document.createElement('link')
  placeholders.rel='stylesheet';placeholders.href='/placeholders.css?v=cards1'
  const slot=document.createElement('slot')
  root.append(placeholders,link,slot)
  const main=document.createElement('div');main.className='directory';main.style.visibility='hidden'
  link.onload=link.onerror=()=>{slot.remove();main.style.visibility='';if(restore)scrollTo(0,state.y)}
  root.append(main)
 }
 // Keep a single WebGL surface while categories change.
 if(index >= 0 && !host.stopLights){
  const canvas=document.createElement('canvas')
  host.toggleAttribute('data-speed',true)
  canvas.className='lightSpeed'
  canvas.setAttribute('aria-hidden','true')
  root.querySelector('.directory').before(canvas)
  let dispose
  host.stopLights=()=>{dispose?.();canvas.remove()}
  import('./light-speed.js?v=1').then(({lightSpeed})=>{
   if(canvas.isConnected)dispose=lightSpeed(canvas)
  }).catch(()=>canvas.remove())
 }
 root.querySelector('.directory').style.setProperty('--tone',accent[index])
 root.addEventListener("click",onClick)
 root.addEventListener('input',ev=>{if(ev.target.id==='query'){state.text=ev.target.value;renderCards()}} ,{signal:ctx.signal})

 root.addEventListener('error',onImageError,true)
 paint()
 if(switchY!==undefined){
  scrollTo({top:switchY,behavior:'instant'})
  root.querySelector('.categories [aria-current]')?.focus({preventScroll:true})
 }
 if(opened==='cart')cartPanel()
 if(opened==='filters')filterPanel()
 if(focus){const el=root.getElementById(focus);el?.focus({preventScroll:true});if(cursor)el?.setSelectionRange(cursor,cursor)}
 if(restore)requestAnimationFrame(()=>{if(live===ctx)scrollTo({top:state.y,behavior:'instant'})})
}
function onImageError(e){if(e.target.tagName==='IMG')e.target.remove()}
const byId=id=>live.m.events.find(e=>e.id===id)
function booked(e){
 const acc=window.gyanithBookingState
 if(live.m.preview)return read('gy27:bookings').includes(e.id)?'Sample booked':''
 return acc?.registered.includes(e.id)?'Registered':acc?.pending.includes(e.id)?'Pending':''
}
function back(){
 const {m}=live
 return `<div class="crumb"><a href="${m.id?gyRoutes.path(m.route):'/'}">${icon('back')}${m.id?'All '+titles[live.index].toLowerCase():'Back to city'}</a>${m.preview?'<span>Preview</span>':''}</div>`
}
function cartButton(){return `<button class="cartBtn" data-action="cart" aria-label="Open cart">${icon('cart')}<span>Cart</span><b>${live.cart.length||""}</b></button>`}
function shell(){
 const {state,index}=live
 const width=[897,745,433,485][index]
 const name=titles[index]
 return `<header class="hero">
 <canvas class="coast" aria-hidden="true"></canvas>
 <h1 aria-label="${name}"><svg aria-hidden="true" viewBox="0 0 ${width} 266">
 <text x="5" y="254" textLength="${width-10}" lengthAdjust="spacingAndGlyphs">${name.toUpperCase()}</text>
 </svg></h1><p>${slogans[index]}</p></header>
 <div class="wrap listings">
 <nav class="categories" aria-label="Event categories">
 ${[3,0,1,2].map(i=>`<a href="${gyRoutes.path(categories[i])}"${index===i?' aria-current="page"':''}>${i===3?'All Events':titles[i]}</a>`).join('')}
 </nav>
 <div class="tools"><label><input id="query" type="search" placeholder="Search ${name.toLowerCase()}" aria-label="Search ${name.toLowerCase()}" value="${esc(state.text)}"></label>
 <button class="filter" data-action="filters" aria-label="Filter and sort listings">${icon('filter')}<strong></strong></button>
 ${cartButton()}</div>
 <div class="results" aria-live="polite"></div><div class="grid"></div></div>`
}
function options(pairs,selected){return pairs.map(([value,text])=>`<option value="${esc(value)}" ${selected===value?'selected':''}>${esc(text)}</option>`).join('')}
function paint(){
 const {m,root}=live
 const el=root.querySelector('.directory')
 const e=byId(m.id)
 const warning=m.offline?'<div class="notice">Offline programme · Booking paused <button data-action="retry">Retry</button></div>':''
 el.innerHTML=warning+(m.id?(e?detail(e):`<div class="wrap missing">${back()} ${m.ready?'<h2>Listing unavailable</h2>':window.gyPlaceholderCards('Loading event',false,1)}</div>`):shell())+'<div role="status" class="toast"></div>'
 coast(el.querySelector('.coast'),live.index)
 if(!m.id)renderCards()
}
function filterList(){
 const {m,index,state:s}=live
 const saved=m.saved()
 const list=m.events.filter(e=>(index===3||e.category===index)&&
 (s.status==='archive'?e.state==='archive':e.state!=='archive')&&
 (!s.dept||e.department===s.dept)&&(!s.format||e.format===s.format)&&
 (s.status!=='open'||active(e))&&(s.status!=='saved'||saved.includes(e.id))&&
 (!s.fee||(s.fee==='paid'?e.fee>0:s.fee==='free'?!e.fee:e.fee<50000))&&
 (s.sort!=='prize'||e.prize)&&[e.title,e.department,e.details,e.venue,labels[e.category]].join(' ').toLowerCase().includes(s.text.trim().toLowerCase()))
 if(s.sort==='date')list.sort((a,b)=>(Date.parse(a.start)||Infinity)-(Date.parse(b.start)||Infinity))
 if(s.sort==='fee')list.sort((a,b)=>a.fee-b.fee)
 return list
}
function renderCards(){
 const {root,m,index,state:s}=live
 const count=['fee','format','dept','status','sort'].filter(k=>s[k]).length
 const grid=root.querySelector('.grid')
 if(!m.ready){
  root.querySelector('.results').replaceChildren()
  grid.innerHTML='<div style="grid-column:1/-1">'+window.gyPlaceholderCards('Loading programme',false,6)+'</div>'
  return
 }
 const list=filterList()
 const label=index===3?'event':labels[index].toLowerCase()
 root.querySelector('.filter strong').textContent=count||''
 root.querySelector('.results').innerHTML=`<span>${list.length} ${label}${list.length===1?'':'s'}</span>${count||s.text||s.sort?'<button data-action="reset">Clear filters ×</button>':''}`
 const empty=count||s.text||s.sort?'No matches. Try another filter.':'The programme will appear here when published.'
 root.querySelector('.grid').innerHTML=list.map(card).join('')||`<p class="empty">${empty}</p>`
}
function card(e){
 const {m}=live
 const id=esc(e.id),saved=m.saved().includes(e.id)
 const state=booked(e)||(e.state==='archive'?'Archive':!active(e)?'Closed':e.regularFee?'Early bird':'')
 return `<article style="--card:${accent[e.category]}">
 <a class="entry" href="${gyRoutes.path(m.route)}/${encodeURIComponent(e.id)}" aria-label="Explore ${esc(e.title)}">
 ${art(e)}<div class="paper">
 <div class="over">${labels[e.category]} · ${esc(duration(e)||e.department||e.format||schedule(e))}</div>
 <h2>${esc(e.title)}</h2>
 <div class="price"><strong>${cost(e)}</strong>${state?`<em>${state}</em>`:''}</div>
 <span class="explore">Explore ${icon('arrow')}</span></div></a>
 <button class="bookmark" data-action="save" data-id="${id}" aria-label="Save ${esc(e.title)}" aria-pressed="${saved}">${icon('star')}</button></article>`
}
function dialog(panel,title,body){
 const root=live.root
 root.querySelector('dialog')?.close()
 const d=document.createElement('dialog')
 d.dataset.panel=panel;d.setAttribute('aria-label',title)
 d.style.setProperty('--tone',accent[live.index])
 d.innerHTML=`<div class="dialogtop"><h2>${esc(title)}</h2><button data-action="close" aria-label="Close">${icon('close')}</button></div>${body}`
 d.onclose=()=>d.remove()
 root.append(d);d.showModal()
 return d
}
function filterPanel(){
 const {m,index,state:s}=live
 const departments=[...new Set(m.events.filter(e=>index===3||e.category===index).map(e=>e.department).filter(Boolean))].sort()
 const field=(k,title,rows)=>`<label>${title}<select name="${k}">${options(rows,s[k])}</select></label>`
 const d=dialog('filters','Filters',`<form>
 ${field('sort','Sort by',[['','Festival order'],['date','Starting first'],['fee','Lowest price'],['prize','Prize events']])}
 ${field('dept','Department',[['','All departments'],...departments.map(v=>[v,v])])}
 ${field('format','Participation',[['','Solo or team'],['Solo','Solo'],['Team','Team']])}
 ${field('fee','Registration fee',[['','Any fee'],['free','Free'],['paid','Paid'],['under','Under ₹500']])}
 ${field('status','Availability',[['','Current listings'],['open','Open now'],['saved','Saved'],['archive','Archive']])}
 <div class="buttons"><button type="button" data-action="reset">Reset</button><button class="solid" type="submit">Apply filters</button></div></form>`)
 d.querySelector('form').onsubmit=ev=>{ev.preventDefault();Object.assign(s,Object.fromEntries(new FormData(ev.target)));d.close();renderCards()}
}

function action(e){
 if(!active(e)||live.m.offline)return `<button disabled>${live.m.offline?'Offline':e?.state==='archive'?'Archived':'Closed'}</button>`
 const status=booked(e)
 if(status)return `<a class="solid" href="${e.sample?'/my':'/login'}">${status} ↗</a>`
 return `<button class="solid" data-action="book" data-id="${esc(e.id)}">${e.sample?'Try booking':'Register'} ${icon('arrow')}</button>`
}
function detail(e){
 const {m,tab,index,cart}=live
 const item=(a,v)=>v?`<div><dt>${a}</dt><dd>${esc(v)}</dd></div>`:''
 const tabs=['About','Rules','FAQ']
 const link=(url,text)=>/^https:\/\//i.test(url||'')?`<a class="resource" target="_blank" rel="noopener noreferrer" href="${esc(url)}">${text} ↗</a>`:''
 const reserve=active(e)&&!m.offline&&!booked(e)
 const faq=[['How do I enter?',e.format==='Team'?'The captain adds each member by Gyanith ID. One fee covers the team. Each member gets a separate entry QR.':'Register with your own email and use your Passport for entry.'],['Where is my entry pass?','Confirmed entries appear in Passport. Preview bookings do not issue passes.'],...(e.faq||'').split('\n').filter(Boolean).map(v=>v.includes('|')?[v.split('|')[0],v.slice(v.indexOf('|')+1)]:['More information',v])]
 const text=tab==='About'?`<p>${esc(e.details)}</p>${link(e.link,'More information')}${e.venue?`<a class="resource" href="/map/${encodeURIComponent(e.id)}">View on map ↗</a>`:''}`:tab==='Rules'?`<p>${esc(e.rules||'The organiser has not published additional rules.')}</p>${link(e.rulebook,'Open rulebook')}`:faq.map(([q,a])=>`<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')
 return `<div class="detail">
 <div class="panorama"><canvas class="coast" aria-hidden="true"></canvas>
 <div class="wrap focus"><div>${back()}<h1>${esc(e.title)}</h1></div><div class="posterFrame">${art(e)}</div></div></div>
 <div class="wrap">
 <div class="split"><section><nav aria-label="Event information">${tabs.map(t=>`<button data-action="tab" data-id="${t}" aria-pressed="${t===tab}">${t}</button>`).join('')}</nav><div class="text">${text}</div></section>
 <aside><div class="purchaseTitle"><h2>Registration</h2>${cartButton()}</div><dl>${item('Date',valid(e.start)?when(e.start):schedule(e))}${item('Start time',valid(e.start)?when(e.start,true)+' IST':'')}${item('Duration',duration(e))}${item('Venue',m.venue(e))}${item('Entry',e.format)}${item('Prize pool',e.prize)}${item('Capacity',e.limit)}${item('Closes',valid(e.deadline)?when(e.deadline)+' · '+when(e.deadline,true):'')}</dl>
 ${e.regularFee?`<p>Early bird until ${when(e.earlyUntil)}, ${when(e.earlyUntil,true)} IST</p>`:''}
 <div class="buy"><span><small>${e.format==='Team'?'Per team':'Per person'}</small><b>${cost(e)}</b></span>${action(e)}
 ${reserve?`<button data-action="add" data-id="${esc(e.id)}" aria-label="Add to cart">${icon('cart')}<span>${cart.includes(e.id)?'View cart':'Add to cart'}</span></button>`:''}</div></aside></div></div></div>`
}
function setCart(ids){
 live.cart=[...new Set(ids)]
 try{localStorage.setItem(live.cartKey,JSON.stringify(live.cart))}catch{}
 const count=live.root.querySelector('.cartBtn b')
 if(count)count.textContent=live.cart.length||""
}
function cartPanel(){
 const {cart,m}=live
 const list=cart.map(byId)
 const entries=list.filter(e=>active(e)&&!booked(e))
 let conflicts=[]
 entries.forEach((e,j)=>{for(const f of entries.slice(j+1))if(Date.parse(e.start)<Date.parse(f.end)&&Date.parse(f.start)<Date.parse(e.end))conflicts.push(e.title+' overlaps '+f.title)})
 dialog('cart','Your cart',cart.length?`
 ${list.map((e,i)=>`<div class="cartItem">
 <div>${e?`<a href="${gyRoutes.path(categories[e.category])}/${encodeURIComponent(e.id)}">${esc(e.title)}</a><small>${esc(schedule(e))} · ${cost(e)}</small>`:'Unavailable'}</div>
 <button aria-label="Remove from cart" data-action="remove" data-id="${esc(cart[i])}">${icon('close')}</button>
 ${e?action(e):''}</div>`).join('')}
 <div class="total">Total remaining <strong>${money(entries.reduce((n,e)=>n+e.fee,0))}</strong></div>
 ${conflicts.map(x=>`<p class="conflict">${esc(x)}</p>`).join('')}
 <p>A cart does not reserve seats. Confirm team members before payment.</p>
 ${!m.preview&&!m.offline&&entries.length?'<a class="solid" href="/login?cart='+encodeURIComponent(entries.map(e=>e.id).join(','))+'">Review cart →</a>':''}
 <button class="wide" data-action="close">Continue exploring</button>`:'<p>Your cart is empty.</p><button class="solid" data-action="close">Explore listings</button>')
}
function onClick(ev){
 const category=ev.target.closest('.categories a')
 if(category && !ev.ctrlKey && !ev.metaKey && !ev.altKey && !ev.shiftKey){
  if(category.hasAttribute('aria-current'))ev.preventDefault()
  else live.switchY=scrollY
  return
 }
 const button=ev.target.closest('[data-action]')
 if(!button){if(ev.target.closest('a[href]'))live.root.querySelector('dialog')?.close();return}
 const {m,root,state}=live
 const {action:cmd,id}=button.dataset
 const e=byId(id)
 const close=()=>root.querySelector('dialog')?.close()
 switch(cmd){
 case 'filters':filterPanel();break
 case 'close':close();break
 case 'reset':close();Object.assign(state,defaults());paint();break
 case 'cart':cartPanel();break
 case 'remove':setCart(live.cart.filter(x=>x!==id));paint();cartPanel();break
 case 'add':setCart([...live.cart,id]);paint();cartPanel();break
 case 'save':m.save(id);button.setAttribute('aria-pressed',String(m.saved().includes(id)));if(state.status==='saved')renderCards();break
 case 'tab':live.tab=id;paint();root.querySelector('[data-id="'+id+'"]')?.focus({preventScroll:true});break
 case 'retry':m.reload();break
 case 'book':
  if(!active(e)||m.offline||booked(e))return
  close()
  if(e.sample){
   dialog('preview','Review booking',`<h3>${esc(e.title)}</h3><p>${esc(schedule(e))} IST · ${esc(m.venue(e))}</p><div class="total">Sample total <strong>${money(e.fee)}</strong></div><p>Preview only. No charge or valid pass will be issued.</p><button class="solid" data-action="confirm" data-id="${esc(id)}">Confirm sample</button>`)
  }else{
   const trigger=document.querySelector('#bookingActions button')
   trigger.dataset.selected=id;trigger.click()
  }
  break
 case 'confirm':
  if(!m.preview||!e?.sample)return
  m.reserve(e);setCart(live.cart.filter(x=>x!==id));close();paint()
  dialog('success','Sample booked',`<p>${esc(e.title)} was added to your sample schedule.</p><div class="buttons"><a href="/my" class="solid">My schedule ↗</a><button data-action="${live.cart.length?'cart':'close'}">${live.cart.length?'View cart':'Done'}</button></div>`)
 }
}
window.addEventListener('gy:complete',ev=>{
 if(!live||live.m.preview)return
 setCart(live.cart.filter(id=>id!==ev.detail));paint()
})
window.addEventListener('gy:booked',()=>{if(live&&!live.m.preview&&!live.root.querySelector('dialog[open]')){if(live.m.id)paint();else renderCards()}})


