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
let token=++seq;display('Loading events…')
try{
let {events,mode,content=[]}=await request('/api/events')
const all=events
events=[...content.filter(e=>e.category===14).map(p=>({...p,details:p.details+' · Includes '+p.includes.map(id=>all.find(e=>e.id===id)?.title||'Unavailable').join(', ')})),...all]
if(token!==seq||!dialog.open)return
const resume=selected&&new URLSearchParams(location.search).get('resume')==='1'
if(resume){
 const existing=events.find(e=>e.id===selected)
 const status=await request('/identity',{})
 if(!existing||!status.pending?.includes(selected))return display('<a href="/login">Check your order in Passport ↗</a>')
 return form(existing,mode,i)
}
let entries=events.map(unpackShow).filter(e=>i===3?e.state==='open':e.category===i&&!e.retired)
const chosen=entries.find(e=>String(e.id)===selected);if(chosen&&(!chosen.fee||mode!=='off'))return form(chosen,mode,i)
display('<small>Gyanith · NIT Puducherry</small><h2>'+heading[i]+'</h2>'+(entries.length?'':'<p>No events are open here yet.</p>')+entries.map(e=>'<details><summary>'+escape(e.title)+' <small>'+(e.state==='archive'?'2026 archive':money(e.fee))+'</small></summary><p style="white-space:pre-wrap">'+escape(e.details)+'</p><p>'+escape([e.schedule,parseVenue(e.venue).name].filter(Boolean).join(' · '))+'</p>'+(e.state==='open'?(e.fee&&mode==='off'?'<p>Online payment is not yet available.</p>':'<button class="pill" data-book="'+e.id+'">Register '+(e.fee&&mode==='test'?'(test only)':'')+' →</button>'):e.state==='closed'?'Registration closed':'')+'</details>').join(''))
box.querySelectorAll('[data-book]').forEach(el=>el.onclick=()=>form(entries.find(e=>e.id==el.dataset.book),mode,i))
}catch(e){display(escape(e.message))}}
async function form(e,mode,i){
let identity
try{identity=await request('/identity',{})}catch(err){if(err.status!==401)return display('<p>Could not check your registrations. Reconnect and try again.</p>');location.assign('/login?event='+encodeURIComponent(e.id));return}
if(!dialog.open)return
if(identity.pending?.includes(e.id)&&!new URLSearchParams(location.search).has('resume'))return display('<h2>Payment pending</h2><a href="/login">Check payment in Passport ↗</a>')
if(identity.registered?.includes(e.id))return display('<h2>Registered</h2><a href="/login">Passport ↗</a>')
display('<small>'+money(e.fee)+(e.fee&&mode==='test'?' · TEST ONLY · No real booking':'')+'</small><h2>'+escape(e.title)+'</h2>'+(e.category===14?'<p>'+escape(e.details)+'</p>':'')+'<form id="booking"><b>01 &nbsp; Participant details</b><p>'+escape(e.format==='Team'?'Team entry · Each participant registers separately. Join your team in Passport.':e.format==='Solo'?'Solo entry':'')+'</p><div class="tracks"><button type="button">NIT Puducherry</button><button type="button">Other college</button></div><small class="schoolNote"></small><label>Full name<input name="name" maxlength="120" required autocomplete="name"></label><label>College<input name="college" maxlength="180" required autocomplete="organization" list="schools"></label><datalist id="schools"><option>NIT Puducherry</option><option>NIT Calicut</option><option>NIT Tiruchirappalli</option></datalist><label>Email<input name="email" type="email" required autocomplete="email"></label><label>Phone<input name="phone" type="tel" pattern="[+]?[0-9]{10,15}" required autocomplete="tel"></label><p>Organisers will use these details to manage your registration and payment. Save your reference after submitting.</p><p role="alert"></p><button class="pill">'+(e.fee?mode==='cash'?'Reserve · pay at desk ':'Pay '+money(e.fee):'Confirm registration')+'</button> <button type="button" class="pill">Back</button></form>')
let f=box.querySelector('form');f.elements.email.value=identity.email;f.elements.email.readOnly=true;f.lastElementChild.onclick=()=>show(i)
const mail=f.elements.email,school=f.elements.college,tracks=f.querySelector('.tracks'),campus=()=>/@nitpy[.]ac[.]in$/i.test(mail.value.trim())
function track(home){
 Array.from(tracks.children).forEach((b,i)=>b.setAttribute('aria-pressed',home===(i===0)))
 school.readOnly=home
 if(home)school.value='NIT Puducherry'
 else if(school.value==='NIT Puducherry')school.value=''
 f.querySelector('.schoolNote').textContent=home?'Use your @nitpy.ac.in email.':'Enter your college’s full name and your own email.'
 mail.setCustomValidity(home&&!campus()?'Enter your @nitpy.ac.in address.':'')
}
tracks.firstChild.onclick=()=>{if(mail.readOnly&&!campus()){if(confirm('Sign out and use your @nitpy.ac.in email?'))request('/signout',{}).then(()=>location.assign('/login?event='+encodeURIComponent(e.id)+'&campus=1')).catch(err=>f.querySelector('[role]').textContent=err.message);return}track(true)}
tracks.lastChild.onclick=()=>{if(campus()&&mail.readOnly){f.querySelector('.schoolNote').textContent='Your verified NITPY address selects NIT Puducherry.';return}track(false)}
mail.oninput=()=>track(campus()||school.readOnly)
track(campus())
const submit=f.querySelector('button:not([type])'),finishLabel=submit.textContent
submit.textContent='Review registration →'
f.addEventListener('input',()=>{f.querySelector('.review')?.remove();submit.textContent='Review registration →'})
f.onsubmit=async ev=>{
ev.preventDefault();let btn=f.querySelector('button:not([type])'),msg=f.querySelector('[role]');if(!f.querySelector('.review')){
 const review=document.createElement('section')
 review.className='review'
 review.style='padding:18px;background:#192633;color:white;margin:16px 0;border-radius:10px'
 review.innerHTML='<b>02 &nbsp; Review registration</b><p>'+escape(e.title)+'</p><p>'+[...new FormData(f).values()].map(escape).join('<br>')+'</p><strong>Total · '+money(e.fee)+'</strong><p>'+(e.fee?mode==='cash'?'Pay at the campus desk.':mode==='test'?'Test payment only.':'Continue to Razorpay.':'No payment required.')+'</p>'+(e.fee?'<p>Fees are non-refundable. Events may be cancelled even after payment. The organisers decide exceptions, subject to applicable law. <a href="/terms" target="_blank" rel="noopener">Read terms ↗</a></p>':'')+'<button type="button">Edit details</button>'
 btn.before(review)
 review.querySelector('button').onclick=()=>{review.remove();btn.textContent='Review registration →';f.elements.name.focus()}
 btn.textContent=finishLabel
 btn.scrollIntoView({block:'nearest'})
 return
}
btn.disabled=true
let fields=Object.fromEntries(new FormData(f)),ref=''
try{
if(e.fee&&mode!=="cash"&&!window.Razorpay)await new Promise((ok,no)=>{let s=document.createElement('script');s.src='https://checkout.razorpay.com/v1/checkout.js';const timer=setTimeout(()=>{s.remove();no(Error('Razorpay took too long to load. Please retry.'))},15000)
s.onload=()=>{clearTimeout(timer);ok()};s.onerror=()=>{clearTimeout(timer);no(Error('Cannot load Razorpay.'))};document.head.append(s)})
let o=await request('/register',{...fields,event:e.id,fee:e.fee,checkout:mode,revision:e.revision})
ref=o.reference||o.id
const result=title=>display('<small>Gyanith</small><h2>'+title+'</h2><p>'+escape(e.title)+' · '+money(e.fee)+'</p><p>Reference · '+(o.reference||o.id)+'</p><a class="pill" href="/login">My passes ↗</a> <a href="/my">My schedule ↗</a>')
if(o.cash||!e.fee)window.dispatchEvent(new CustomEvent('gy:complete',{detail:e.id}))
if(o.cash)return result('Reserved · Pay at the cash desk')
if(!e.fee){refreshBookings();return result('Registration confirmed')}
if(!o.order_id||o.amount!==e.fee||o.currency!=='INR'||!['test','live'].includes(mode)||!o.key?.startsWith('rzp_'+mode+'_'))throw Error('Checkout changed. Refresh before retrying.')
dialog.close()
let handled=false
const options=mode==='live'?{config:{display:{blocks:{domesticupi:{name:'UPI',instruments:[{method:'upi'}]}},sequence:['block.domesticupi'],preferences:{show_default_blocks:false}}}}:{}
const checkout=new Razorpay({...options,key:o.key,amount:o.amount,currency:o.currency,order_id:o.order_id,name:'Gyanith',description:e.title,notes:o.notes,prefill:{name:fields.name,email:fields.email,contact:fields.phone},theme:{color:'#fa6026'},modal:{ondismiss:()=>!handled&&result('Checkout closed · payment unconfirmed')},handler:async response=>{
handled=true
try{let v=await request('/verify',{id:o.id,razorpay_order_id:response.razorpay_order_id,razorpay_payment_id:response.razorpay_payment_id,razorpay_signature:response.razorpay_signature});if(v.status!=='paid')throw Error();window.dispatchEvent(new CustomEvent('gy:complete',{detail:e.id}));refreshBookings();result(mode==='test'?'Test payment successful':'Payment confirmed')}catch{result('Payment under review. Contact organisers before retrying.')}}})
checkout.on('payment.failed',()=>{handled=true;checkout.close();result('Payment failed · check payment status before retrying')})
checkout.open()
}catch(err){if(!dialog.open)dialog.showModal();msg.textContent=err.message+' '+ref;btn.disabled=false
if(err.message.includes('is full')&&e.category<4){
 const wait=document.createElement('button');wait.type='button';wait.className='pill';wait.textContent='Join waitlist'
 wait.onclick=async()=>{try{await request('/waitlist',{event:e.id});wait.disabled=true;wait.textContent='On waitlist · No seat reserved'}catch(e){msg.textContent=e.message}}
 msg.append(wait)
}}
}}
document.querySelectorAll('[data-id]').forEach(el=>el.onclick=()=>show(+el.dataset.id,el.dataset.selected))
const selected=new URLSearchParams(location.search).get('book');if(selected)show(3,selected)


let marked=new Set(),pending=new Set(),generation=0
const original=new WeakMap()
async function refreshBookings(){
 if(new URLSearchParams(location.search).get('preview')==='1')return
 const seq=++generation
 try{
 const state=await request('/identity',{})
 if(seq!==generation)return
 document.querySelector('.registerLink')?.setAttribute('title','Open your Passport')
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
 document.querySelector('.registerLink')?.removeAttribute('title')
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
 link.href='/login';link.className=button.className;link.dataset.passLink=id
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
