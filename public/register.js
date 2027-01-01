function unpackShow(e){
 if(e.category!==3)return e
 const m=/\n\[show-image:(https:\/\/[^\s\]]+)\]$/.exec(e.details)
 return m?{...e,details:e.details.slice(0,m.index),photo:m[1]}:e
}
(()=>{
if(location.protocol==='file:'){
const a=document.createElement('a');a.href='http://127.0.0.1:3210/';a.textContent='Open registration site ↗';a.className='pill'
document.querySelector('[data-id="3"]').replaceWith(a);return}
const box=document.querySelector('dialog div'),dialog=document.querySelector('dialog'),escape=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'),money=n=>n?'₹'+(n/100).toLocaleString('en-IN'):'Free'
const request=async(path,b)=>{let r=await fetch(path,b?{signal:AbortSignal.timeout(30000),method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}:{signal:AbortSignal.timeout(15000)});let o=await r.json();if(!r.ok)throw Object.assign(Error(o.error),{status:r.status});return o}
const display=html=>{box.innerHTML=html;if(!dialog.open)dialog.showModal();dialog.scrollTop=0}
const heading=['Competitions','Workshops','Gaming & strategy','Registration']
let seq=0
async function show(i,selected){
let token=++seq;display(window.gyPlaceholderCards('Loading events',true))
try{
let {events,mode,content=[]}=await request('/api/events')
const all=events
events=[...content.filter(e=>e.category===14).map(p=>({...p,details:p.details+' · Includes '+p.includes.map(id=>all.find(e=>e.id===id)?.title||'Unavailable').join(', ')})),...all]
if(token!==seq||!dialog.open)return
const resume=selected&&new URLSearchParams(location.search).get('resume')==='1'
if(resume){
 const existing=events.find(e=>e.id===selected)
 const status=await request('/identity',{})
 if(!existing||!status.pending?.includes(selected))return display('<a href="/login?view=registrations">Check your registration ↗</a>')
 return form(existing,mode,i)
}
let entries=events.map(unpackShow).filter(e=>i===3?e.state==='open':e.category===i&&!e.retired)
const chosen=entries.find(e=>String(e.id)===selected);if(chosen&&(!chosen.fee||mode!=='off'))return form(chosen,mode,i)
display('<small>Gyanith · NIT Puducherry</small><h2>'+heading[i]+'</h2>'+(entries.length?'':'<p>No events are open here yet.</p>')+entries.map(e=>'<details><summary>'+escape(e.title)+' <small>'+(e.state==='archive'?'2026 archive':money(e.fee))+'</small></summary><p style="white-space:pre-wrap">'+escape(e.details)+'</p><p>'+escape([e.schedule,parseVenue(e.venue).name].filter(Boolean).join(' · '))+'</p>'+(e.state==='open'?(e.fee&&mode==='off'?'<p>Online payment is not yet available.</p>':'<button class="pill" data-book="'+e.id+'">Register '+(e.fee&&mode==='test'?'(test only)':'')+' →</button>'):e.state==='closed'?'Registration closed':'')+'</details>').join(''))
box.querySelectorAll('[data-book]').forEach(el=>el.onclick=()=>form(entries.find(e=>e.id==el.dataset.book),mode,i))
}catch(e){display(escape(e.message))}}
function form(e){
 location.assign('/login?event='+encodeURIComponent(e.id))
}
document.querySelectorAll('[data-id]').forEach(el=>el.onclick=()=>show(+el.dataset.id,el.dataset.selected))
const selected=new URLSearchParams(location.search).get('book');if(selected)show(3,selected)


let marked=new Set(),pending=new Set(),generation=0
const original=new WeakMap()
function accountLink(signedIn){
 const link=document.querySelector('.registerLink')
 if(!link)return
 link.querySelector('span').textContent=signedIn?'My profile':'Register'
 if(signedIn)link.title='Open your Gyanith profile'
 else link.removeAttribute('title')
}
async function refreshBookings(){
 if(new URLSearchParams(location.search).get('preview')==='1')return
 const seq=++generation
 try{
 const state=await request('/identity',{})
 if(seq!==generation)return
 accountLink(true)
 marked=new Set(state.registered);pending=new Set(state.pending)
 }catch(e){
 if(seq!==generation)return
 if(e.status!==401){
 if(!document.getElementById('checkStatus')){
 const notice=document.createElement('button');notice.id='checkStatus';notice.textContent='Could not check registrations · Retry'
 notice.style.cssText='position:fixed;bottom:15px;left:5%;z-index:50000;background:#222;color:white;padding:12px'
 notice.onclick=refreshBookings;document.body.append(notice)
 }
 return
 }
 accountLink(false)
 marked.clear();pending.clear()
 }
 document.getElementById('checkStatus')?.remove()
 paintBookings()
}
function paintBookings(){
 window.gyanithBookingState={registered:[...marked],pending:[...pending]}
 window.dispatchEvent(new Event('gy:booked'))
 for(const link of document.querySelectorAll('[data-pass-link]')){
 const button=original.get(link)
 if(button)link.replaceWith(button)
 }
 for(const button of document.querySelectorAll('[data-booking],[data-book],[data-book-detail]')){
 const id=button.dataset.booking||button.dataset.book||button.dataset.bookDetail
 if(!marked.has(id)&&!pending.has(id))continue
 const link=document.createElement('a')
 link.href='/login?event='+encodeURIComponent(id);link.className=button.className;link.dataset.passLink=id
 link.textContent=marked.has(id)?'✓ Registered · QR ↗':'Payment pending · Check status ↗'
 original.set(link,button);button.replaceWith(link)
 }
 observer.takeRecords()
}
const observer=new MutationObserver(changes=>{
 if((marked.size||pending.size)&&changes.some(c=>[...c.addedNodes].some(n=>n.nodeType===1&&(n.matches('[data-booking],[data-book],[data-book-detail]')||n.querySelector('[data-booking],[data-book],[data-book-detail]')))))paintBookings()
})
observer.observe(document.body,{childList:true,subtree:true})
window.addEventListener('pageshow',e=>{if(e.persisted)refreshBookings()});refreshBookings()
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshBookings()})
})()
