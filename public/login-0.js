(()=>{

const selector=q=>document.querySelector(q),msg=selector('#notice')
const params=new URLSearchParams(location.search)
const mail=selector('#mail'),code=selector('#code'),submit=selector('#submitAuth'),retry=selector('#switchMode'),notice=selector('#notice')
let busy=false,until=Number(sessionStorage.otpUntil)||0
const digits=selector('#digits'),authForm=selector('#auth')
function showDigits(){
 const size=Math.max(6,code.value.length)
 if(digits.childElementCount!==size){
  digits.replaceChildren(...Array.from({length:size},(_,i)=>{
   const cell=document.createElement('span')
   cell.style.setProperty('--index',i)
   return cell
  }))
  digits.classList.toggle('compact',size>8)
 }
 const at=code.selectionStart??0
 Array.from(digits.children).forEach((cell,i)=>{
  cell.textContent=code.value[i]||''
  cell.classList.toggle('cursor',i===Math.min(at,size-1))
  cell.classList.toggle('selected',i>=at&&i<code.selectionEnd)
 })
}
code.addEventListener('input',()=>{
 const at=code.selectionStart
 const clean=code.value.replace(/[^0-9]/g,'')
 if(code.value!==clean){
  const caret=code.value.slice(0,at).replace(/[^0-9]/g,'').length
  code.value=clean;code.setSelectionRange(caret,caret)
 }
 showDigits();tick()
})
code.addEventListener('paste',event=>{
 const text=event.clipboardData?.getData('text')
 if(!text)return
 const value=text.replace(/[^0-9]/g,'').slice(0,12)
 if(!value)return
 event.preventDefault();code.value=value;showDigits();tick()
})
code.addEventListener('click',ev=>{
 if(!ev.detail)return
 const box=digits.getBoundingClientRect()
 const index=Math.min(code.value.length,Math.max(0,Math.floor((ev.clientX-box.left)/box.width*digits.children.length)))
 code.setSelectionRange(index,index);showDigits()
})
document.addEventListener('selectionchange',()=>{if(document.activeElement===code)showDigits()})
function syncCard(){
 const card=authForm.closest('.auth')
 if(!card)return
 card.classList.toggle('verifying',!code.disabled)
 card.querySelector('.authDefault').hidden=!code.disabled
 card.querySelector('.authVerify').hidden=code.disabled
 card.querySelector('.authSwap').hidden=!code.disabled
 card.querySelector('.editEmail').hidden=code.disabled
 selector('#social').hidden=!code.disabled
}
function tick(){
 const seconds=Math.max(0,Math.ceil((until-Date.now())/1000))
 retry.disabled=busy||seconds>0
 submit.disabled=busy||(code.disabled?seconds>0:code.value.length<6)
 retry.textContent=seconds?'Resend in '+seconds+'s':'Resend code'
 submit.textContent=!code.disabled?'Verify code →':seconds?'Retry in '+seconds+'s':'Send code →'
}
function step(sent){
 selector('#codeRow').hidden=retry.hidden=code.disabled=!sent
 code.value=''
 digits.replaceChildren()
 if(sent)showDigits()
 syncCard()
 tick()
}
mail.oninput=()=>{sessionStorage.removeItem('otpChallenge');step(false);notice.textContent=''}
async function attempt(send){
 if(busy||send&&Date.now()<until)return
 busy=true;mail.readOnly=true;tick()
 notice.textContent=send?'Sending…':'Checking…'
 try{
 if(send){
 await api('email-code',{email:mail.value.trim()})
 sessionStorage.otpUntil=until=Date.now()+60000
 sessionStorage.otpChallenge=JSON.stringify({email:mail.value.trim(),until:Date.now()+900000});step(true);code.focus();notice.textContent=''
 }else{await api('confirm',{code:code.value});sessionStorage.removeItem('otpChallenge');sessionStorage.removeItem('otpUntil');location.reload()}
 }catch(e){notice.textContent=e.message;if(e.status===429&&send)sessionStorage.otpUntil=until=Date.now()+60000}
 finally{busy=false;mail.readOnly=false;tick()}
}
selector('#auth').onsubmit=e=>{e.preventDefault();attempt(code.disabled)}
retry.onclick=()=>attempt(true)
try{
 const challenge=JSON.parse(sessionStorage.otpChallenge||'null')
 if(challenge?.until>Date.now()){mail.value=challenge.email;step(true);notice.textContent=''}
}catch{}
tick();setInterval(tick,500)
async function signIn(){
 selector('#signin').hidden=false
 msg.textContent=''
 const note=selector('#googleNote')
 const retryGoogle=selector('#googleRetry')
 retryGoogle.disabled=true
 retryGoogle.onclick=()=>signIn()
 note.textContent=''
 const unavailable=()=>{
  retryGoogle.disabled=false
  note.textContent='Google couldn’t connect. Retry above or use email.'
 }
 const script=document.createElement('script')
 script.src='https://accounts.google.com/gsi/client'
 script.async=true
 const loaded=window.google?.accounts?.id?Promise.resolve():new Promise((resolve,reject)=>{
  script.onload=resolve;script.onerror=reject;setTimeout(()=>reject(Error('timeout')),15000)
 })
 if(!window.google?.accounts?.id)document.head.append(script)
 try{
  const [{nonce,clientId}]=await Promise.all([api('google-start'),loaded])
  google.accounts.id.initialize({client_id:clientId,nonce,auto_select:false,callback:async response=>{
   msg.textContent='Checking your account…'
   try{await api('google-login',{credential:response.credential});location.reload()}
   catch(e){msg.textContent=e.message+' Refresh to try again.'}
  }})
  google.accounts.id.renderButton(selector('#googleButton'),{type:'standard',theme:'outline',size:'large',shape:'rectangular',text:'continue_with',width:Math.min(320,selector('#signin').clientWidth)})
  note.textContent=''
  setTimeout(()=>{if(!selector('#googleButton iframe')?.offsetHeight&&!selector('#googleButton button'))unavailable()},6000)
 }catch{unavailable()}
}
async function api(path,data={}){
const r=await fetch('/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
const d=await r.json()
if(!r.ok)throw Object.assign(Error(d.error),{status:r.status})
return d}

const elById=id=>document.getElementById(id), app=elById('app'),modal=elById('modal')
const paths={bell:'M18 9a6 6 0 0 0-12 0c0 5-2 6-3 8h18c-1-2-3-3-3-8M10 21h4',user:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21v-3a8 6 0 0 1 16 0v3z',calendar:'M4 5h16v16H4zM8 3v4m8-4v4M8 14l3 3 5-6',logout:'M10 4H4v16h6M8 12h13m-5-5 5 5-5 5',copy:'M9 9h11v12H9zM5 16H3V3h12v2',cart:'M2 3h3l3 13h11l3-9H7M11 20a1 1 0 1 1-2 0 1 1 0 0 1 2 0m9 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0',x:'M5 5l14 14M19 5 5 19',refresh:'M20 10a8 8 0 1 0-1 7M20 4v6h-6',arrow:'M3 12h18m-7-7 7 7-7 7',back:'M21 12H3m7-7-7 7 7 7',check:'M4 13l5 5L21 6',trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')

const btn=(label,act,cls='btn',attr='')=>`<button type="button" class="${cls}" data-act="${act}" ${attr}>${label}</button>`

const $=elById
let user,account,rows=[],waiting=[],events=[],bag=[],guests=[],eventIndex=0,filter=14,page='welcome',openBell=false,timer,checkoutBusy=false,mode='off'
const categories={14:'Passes',0:'Competitions',2:'Games',1:'Workshops',3:'Proshows'}
const tabs=[14,0,2,1,3]
const isTeam=e=>e.category<=2&&e.format==='Team'
const amount=fee=>fee?'₹'+(fee/100).toLocaleString('en-IN',{maximumFractionDigits:2}):'Free'
const owners=()=>rows.filter(r=>r.mode!=='test'&&r.status==='pending'&&!r.linked)
const registered=id=>rows.find(r=>r.mode!=='test'&&r.event===id)||rows.find(r=>r.mode!=='test'&&r.access?.some(x=>x.id===id))
const toast=s=>{clearTimeout(timer);$('toast').textContent=s;timer=setTimeout(()=>$('toast').textContent='',5200)}
function show(html,warm=false){modal.className=warm?'warm':'';modal.innerHTML=btn(icon('x'),'close','close','aria-label="Close"')+html;if(!modal.open)modal.showModal();modal.scrollTop=0}
const signin=$('signin'),parking=$('parking'),brand=parking.querySelector('.brand')
let started=false
function go(to){
 page=to;openBell=false;modal.close();render();window.scrollTo(0,0)
}
function render(){
 parking.append(signin)
 const auth=['welcome','register','login'].includes(page),home=['profile','registrations'].includes(page)
 document.body.className=auth?'landing':page==='cart'?'cart':''
 app.innerHTML=`<header><span class="preview">NIT Puducherry</span>
 <div class="row">${auth?'<a class="btn" href="/events">Events</a>':page==='signup'?btn('Logout','logout'):eventsLink()+btn(icon('cart')+' '+bag.length,'cart','btn','aria-label="Cart, '+bag.length+' items"')}</div></header>
 ${home?hero():''}${auth?welcome():page==='signup'?form(true):page==='edit'?form(false):page==='profile'?profile():page==='registrations'?registrations():cart()}
 <div class="foot"><a href="/privacy">Privacy & terms</a>${auth?'<a href="/admin">Organisers</a>':'<a href="/my">My schedule</a><a href="/tickets">Festival passes</a>'}</div>`
 app.querySelector('header').prepend(brand)
 if(auth){
  $('authMount').append(signin);$('authTitle').hidden=true
  syncCard()
  app.querySelector('.editEmail').onclick=()=>{
   if(busy)return
   sessionStorage.removeItem('otpChallenge')
   step(false);notice.textContent='';mail.focus();mail.select()
  }
  if(!started){started=true;signIn()}
 }
 if(page==='cart'&&$('swipe'))swipe()
 if(page==='signup'||page==='edit')setupForm()
 if(page==='registrations')renderCards()
}
async function refresh(){
 const data=await api('me')
 rows=data.rows;waiting=data.waiting||[]
}
async function catalogue(){
 const response=await fetch('/api/events',{cache:'no-store'})
 if(!response.ok)throw Error('Programme unavailable. Refresh and try again.')
 const data=await response.json()
 mode=data.mode
 events=[...data.content.filter(e=>e.category===14),...data.events].filter(e=>!e.retired&&e.state!=='archive')
}
let requested=params.get('event'),requestedCart=params.get('cart')
// Use event IDs across page loads. Array positions can change when new events open.
const draftKey='gy27:participant-cart'
function saveCart(){
 try{
  if(!bag.length)return sessionStorage.removeItem(draftKey)
  const items=bag.map(x=>({event:events[x.i].id,members:x.members}))
  sessionStorage.setItem(draftKey,JSON.stringify({owner:user.uid,items}))
 }catch{}
}
async function ready(){
 await refresh()
 let saved
 try{saved=JSON.parse(sessionStorage.getItem(draftKey))}catch{}
 const items=saved?.owner===user.uid&&Array.isArray(saved.items)?saved.items:[]
 if(items.length||requested||requestedCart){
  await catalogue()
  bag=items.flatMap(item=>{
   const i=events.findIndex(e=>e.id===item.event&&e.state==='open')
   if(i<0||registered(item.event)||!Array.isArray(item.members))return []
   return [{i,members:item.members}]
  })
  saveCart()
 }
 if(requestedCart){
  const keys=new Set(requestedCart.split(','));requestedCart=null;history.replaceState(null,'','/login')
  for(const [i,e] of events.entries())if(keys.has(e.id)&&!registered(e.id)&&e.state==='open'&&!bag.some(x=>x.i===i))bag.push({i,members:[]})
  saveCart()
  return go('cart')
 }
 if(requested){
  const id=requested;requested=null;history.replaceState(null,'','/login')
  const previous=registered(id)
  if(previous){filter=previous.category??14;return go('registrations')}
  go('profile')
  const i=events.findIndex(e=>e.id===id)
  if(i>=0)return join(i)
  return toast('This event is no longer available.')
 }
 go('profile')
}
async function init(){
 try{
  const data=await api('participant-profile')
  account=data.email;user=data.profile
  if(!user){
   await refresh()
   const prior=rows.find(r=>r.mode!=='test')
   user={email:account,name:prior?.name||'',college:prior?.college||''}
   return go('signup')
  }
  await ready()
 }catch(err){
  if(err.status===401)return go(sessionStorage.otpChallenge?'login':'register')
  app.innerHTML='<h2>Passport unavailable</h2><p class="gap">'+esc(err.message)+'</p><a class="btn gap" href="/login">Retry</a>'
 }
}

function welcome(){
 const signup=page!=='login'
 return `<section class="panel auth stack">
 <div class="glassMark"><span aria-hidden="true">✦</span> GYANITH 2027</div>
 <div class="authDefault"><h1>${signup?'Create <em>account</em>':'Welcome <em>back</em>'}</h1>
 <p>${signup?'Register for your Gyanith ID.':'Sign in to your Gyanith account.'}</p></div>
 <div class="authVerify" hidden><h1>Verify <em>email</em></h1><p>Enter the code sent to your inbox.</p></div>
 <div id="authMount"></div>
 <button type="button" class="editEmail" hidden>← Change email address</button>
 <div class="authSwap">${signup?'Already registered?':'New to Gyanith?'} ${btn(signup?'Sign in':'Register',signup?'login':'register','swapLink')}</div>
 </section>`
}

const field=(label,k,val,attrs='',req=true)=>`<label class="field"><span>${label}${req?' <b class="accent">*</b>':''}</span><input name="${k}" value="${esc(val)}" ${attrs} ${req?'required':''} maxlength="90"></label>`
const campuses=[['Puducherry','Karaikal','National Institute of Technology Puducherry'],['Puducherry','Puducherry','Pondicherry University'],['Karnataka','Bengaluru Urban','PES University'],['Tamil Nadu','Chennai','Anna University'],['Tamil Nadu','Tiruchirappalli','National Institute of Technology Tiruchirappalli'],['Kerala','Kozhikode','National Institute of Technology Calicut']]
function form(fresh){
 const v=user
 return `<section style="max-width:1050px;margin:auto"><div class="between wrap"><h2>${fresh?'Complete profile':'Edit profile'}</h2></div><p class="dim gap">Use your verified email. NIT Puducherry students must sign in with their @nitpy.ac.in address.</p>
 <form id="info" class="panel stack gap" autocomplete="off"><div class="details">${field('Your name','name',v.name,'pattern=".*\\S.*"')}${field('Phone number','phone',v.phone,'type="tel" pattern="[0-9]{10}" inputmode="numeric" title="Enter 10 digits"')}${field('Email','email',v.email,'readonly type="email"',false)}</div>
 <div class="formgrid rule"><label class="field"><span>Gender <b class="accent">*</b></span><select name="gender" required><option value="">Select gender</option>${['Female','Male','Non-binary','Prefer not to say'].map(g=>`<option ${g===v.gender?'selected':''}>${g}</option>`).join('')}</select></label>${field('Date of birth','dob',v.dob,'type="date" min="1900-01-01" max="'+new Date().toISOString().slice(0,10)+'"')}</div>
 <label class="row rule"><input type="checkbox" name="school" style="width:20px;min-height:20px;accent-color:#69efcf" ${v.school?'checked':''}> I’m a school student</label>
 <div class="details" id="campus">${field('State','state',v.state,'list="states"')}${field('District','district',v.district,'list="districts"')}${field('College name','college',v.college,'list="schools" placeholder="Search or type a name"')}</div>
 <datalist id="states"></datalist><datalist id="districts"></datalist><datalist id="schools"></datalist>
 <label class="row rule"><input name="discoverable" type="checkbox" style="width:20px;min-height:20px;accent-color:#69efcf" ${v.discoverable?"checked":""}> Allow people with my Gyanith ID to see my name and book a team or workshop place for me.</label>
 ${fresh?'<label class="row rule"><input type="checkbox" name="terms" required style="width:20px;min-height:20px;accent-color:#69efcf"> <span>I agree to the <a href="/terms" target="_blank" rel="noopener">terms</a> and <a href="/privacy" target="_blank" rel="noopener">privacy notice</a></span></label>':''}
 <div class="row actions">${btn(fresh?'Sign out':'Back',fresh?'logout':'profile')}<button class="btn primary">${fresh?'Register':'Save changes'}</button></div></form></section>`
}
function setupForm(){
 const f=$('info'),a=f.elements
 function options(){const fill=(id,opts)=>$(id).innerHTML=[...new Set(opts)].map(x=>'<option value="'+esc(x)+'"></option>').join('')
 fill('states',campuses.map(c=>c[0]));const local=campuses.filter(c=>!a.state.value||c[0]===a.state.value)
 fill('districts',local.map(c=>c[1]));fill('schools',a.school.checked?[]:local.filter(c=>!a.district.value||c[1]===a.district.value).map(c=>c[2]))
 a.college.previousElementSibling.innerHTML=(a.school.checked?'School':'College')+' name <b class="accent">*</b>'}
 if(/@nitpy[.]ac[.]in$/i.test(account)){a.college.value='NIT Puducherry';a.college.readOnly=true;a.school.checked=false;a.school.disabled=true}
 options();f.oninput=options;a.school.onchange=()=>{a.college.value='';options()}

 f.onsubmit=async e=>{
  e.preventDefault()
  const data=Object.fromEntries(new FormData(f)),submit=f.querySelector('button:not([type])')
  submit.disabled=true
  try{
   const fresh=page==='signup'
   const result=await api('save-participant',{...data,school:a.school.checked,discoverable:a.discoverable.checked,terms:!!a.terms?.checked})
   user=result.profile
   if(fresh)await ready();else go('profile')
   toast(fresh?'Your Gyanith ID is '+user.uid:'Profile updated')
  }catch(err){toast(err.message)}finally{submit.disabled=false}
 }
}

function hero(){
 const pending=owners(),count=pending.length,kind='Your'
 return `<div class="top"><div class="grow"><h1>${esc(user.name)}</h1>${btn('Gyanith ID · '+user.uid+' '+icon('copy'),'copy','mono uid','title="Copy Gyanith ID"')}</div>
 ${btn(icon('bell')+(count?'<span class="badge">'+count+'</span>':''),'bell','circle','aria-label="Notifications, '+count+' pending" aria-expanded="'+openBell+'"')}
 ${openBell?`<aside class="notice"><div class="section between"><h3>Notifications</h3><div class="row">${btn(icon('refresh'),'refresh','icon','aria-label="Refresh notifications"')}${btn(icon('x'),'bell','icon','aria-label="Close notifications"')}</div></div>${count?`<strong>${kind||'Your'} payment${count===1?' needs':'s need'} attention</strong><p>You have ${count} unfinished order${count===1?'':'s'}. Check the status before paying again.</p>${btn('View pending orders','pending','link')}`:'<p>You’re all caught up.</p>'}</aside>`:''}</div>
 <nav class="tabs">${btn(icon('user')+' My profile','profile','tab '+(page==='profile'?'on':''))}${btn(icon('calendar')+' Registrations','registrations','tab '+(page==='registrations'?'on':''))}${btn(icon('logout')+'<span>Logout</span>','logout','tab right logout','aria-label="Logout"')}</nav>`
}
function profile(){
 const d=(label,k,cls='')=>`<div class="detail ${cls}"><small>${label}</small>${esc(user[k])}</div>`
 return `<section class="panel"><div class="section between"><b class="eyebrow">Personal details</b>${btn('Edit profile','edit')}</div>
 <div class="details">${d('Full name','name')+d('E-mail','email','email')+d('Phone','phone')+d('Gyanith ID','uid')+d('Date of birth','dob')+d('Gender','gender')}</div>
 <div class="section"><b class="eyebrow">${user.school?'School':'College'} details</b></div><div class="details">${d('Name','college','full')+d('District','district')+d('State','state')}</div></section>
 <div class="between wrap gap"><span class="dim small">${user.discoverable?'Share your Gyanith ID only with your team captain.':'Edit your profile to allow bookings by Gyanith ID.'}</span>${btn('View registrations '+icon('arrow'),'registrations','btn')}</div>`
}

function registrations(){
 const counts=c=>rows.filter(r=>r.qr&&(r.category===c||r.access?.some(a=>a.category===c))).reduce((sum,r)=>sum+(r.category===c?1:r.access.filter(a=>a.category===c).length),0)
 const shown=tabs.filter(c=>c!==3||counts(c)||rows.some(r=>r.category===c))
 return `<h2>Registrations</h2><div class="filters">${shown.map(c=>btn(categories[c]+' ('+counts(c)+')','filter:'+c,'mono '+(filter===c?'on':''))).join('')}</div><div class="stack" id="cards"></div>
 <div class="gap row wrap">${eventsLink()}${btn('Refresh status','refresh')}</div>`
}
function renderCards(){
 const visible=[]
 for(const r of rows){
  if((r.category??14)===filter)visible.push(r)
  if(r.qr)for(const x of r.access||[])if(x.category===filter)visible.push({...x,event:x.id,qr:r.qr,id:r.id,name:r.name,included:r.title,status:r.status,mode:r.mode,fee:0})
 }
 if(!visible.length)$('cards').textContent='No '+categories[filter].toLowerCase()+' yet.'
 for(const r of visible){
 const n=rows.indexOf(r)
 const card=document.createElement('article')
 card.className='ticket'
 const body=document.createElement('div');body.className='body';card.append(body)
 function line(tag,value){const el=document.createElement(tag);el.textContent=value;body.append(el);return el}
 const status=r.included?'Included with '+r.included:r.mode==='test'?'Test only · '+r.status:r.qr?'Confirmed':r.linked&&r.status==='creating'?'Waiting for group payment':r.status
 line('small',status).className=r.qr?'ok':'warn'
 line('h3',r.title)
 line('p',[r.schedule,r.venue,r.fee?'Order total '+amount(r.fee):''].filter(Boolean).join(' · '))
 if(r.qr){
  const stub=document.createElement('div')
  stub.className='stub'
  const img=new Image();img.src=r.qr;img.alt='Entry QR for '+r.title;stub.append(img)
  const expand=document.createElement('button');expand.className='link';expand.textContent='Show entry QR'
  expand.onclick=()=>show('<small class="accent">Keep this code private</small><h3 id="title">'+esc(r.title)+'</h3><img class="qr" src="'+esc(r.qr)+'" alt="Entry QR"><p>'+esc(r.name)+'</p><code>'+esc(r.id)+'</code>')
  stub.append(expand);card.append(stub)
 }else{
  card.style.gridTemplateColumns='1fr'
  if(r.mode==='live'&&r.status==='pending'){
   line('p','Already charged? Check payment status before retrying.')
   line('button','Check payment status').onclick=()=>action('refresh')
   if(r.resumable)line('button','Resume this order').onclick=()=>action('retry:'+n)
  }else if(r.mode==='cash'&&r.status==='pending')line('p','Pay at the cash desk and refresh this page.')
  else if(!r.linked)line('p','No valid entry QR. Contact organisers before retrying.')
 }
 if(r.mode==='live'&&r.status==='paid'&&r.fee>0){
  if(r.requested)line('p','Review requested')
  else line('button','Report a payment issue').onclick=()=>action('review:'+n)
 }
 if(r.access?.length&&r.qr){
  line('small','One QR · Show at each included event')
  for(const item of r.access){
   line('p',(item.entered?'✓ Checked in':item.available?'Included':'Unavailable')+' · '+[item.title,item.schedule,item.venue].filter(Boolean).join(' · '))
   showTeam({...item,event:item.id},item.available)
  }
 }else showTeam(r,!!r.qr)
 function showTeam(r,confirmed){
const teamBox=document.createElement('div')
if(r.format&&r.category<=2)line('p',r.format+' entry')
if(confirmed&&r.format==='Team'&&r.category<=2){
teamBox.className='team';const heading=document.createElement('b');heading.textContent=r.title+' · Team';teamBox.append(heading)
function command(title,fn){let btn=document.createElement('button');btn.textContent=title;btn.className='alt';btn.onclick=async()=>{try{let body=fn();if(!body)return;btn.disabled=true;await api('team',{event:r.event,...body});location.reload()}catch(e){btn.disabled=false;teamBox.prepend(e.message+' ')}};teamBox.append(btn)}
if(r.team){
teamBox.append('Invite code '+r.team+' · '+r.members+' members ')
const list=document.createElement('ol')
 for(const person of r.people||[]){
 const li=document.createElement('li')
 li.textContent=person.firstName+(person.self?' · You':'')
 if(r.captain&&!person.self&&person.key){
 const remove=document.createElement('button');remove.className='alt';remove.textContent='Remove'
 remove.onclick=async()=>{if(!confirm('Remove this member from your team? Their registration stays active.'))return;try{await api('team',{event:r.event,remove:person.key});location.reload()}catch(e){remove.textContent=e.message}}
 li.append(remove)
 }
 list.append(li)
 }
 teamBox.append(list)
 const copy=document.createElement('button');copy.textContent='Copy invitation';copy.className='alt'
 copy.onclick=async()=>{try{await navigator.clipboard.writeText('Join my Gyanith team for '+r.title+' · '+r.team+' · '+location.origin+'/login');copy.textContent='Copied'}catch{copy.textContent='Copy the code above'}}
 teamBox.append(copy)
 command('Leave team',()=>confirm('Leave this team? Your registration stays active.')?{leave:true}:null)
}else{
teamBox.append('For existing entries and pass holders: Create one team and share its code, or join with a code. ')
command('Create team',()=>({create:true}))
command('Join with code',()=>{let invite=prompt('Enter your team’s invite code');return invite?{invite}:null})
}
body.append(teamBox)
}
}
if(r.entered){
line('b','✦  Attendance badge earned')
const print=line('button','Print or save certificate')
print.onclick=()=>{
const sheet=$('certificate')
sheet.replaceChildren()
for(const [tag,value] of [['small','GYANITH 2027   /   NIT PUDUCHERRY'],['h1','Certificate of participation'],['p','This certifies that'],['h2',r.name],['p','checked in for'],['h2',r.title],['p',[r.schedule,r.venue,'Karaikal'].filter(Boolean).join(' · ')],['small','Gyanith digital attendance record']]){
const node=document.createElement(tag);node.textContent=value;sheet.append(node)}
window.print()}
}

 if(r.qr)line('code',r.id)
 $('cards').append(card)
 }
}
function eventsLink(label='Browse events',css='btn primary'){
 return '<a class="'+css+'" href="/events">'+label+'</a>'
}
const includes=e=>'Includes '+(e.includes||[]).map(id=>events.find(x=>x.id===id)?.title||'Unavailable').join(', ')
const rights=e=>[e.id,...(e.includes||[])]
const cost=x=>events[x.i].fee*(isTeam(events[x.i])?1:x.members.length+1)
const total=()=>bag.reduce((n,x)=>n+cost(x),0)
function join(i){
 const e=events[i],o=registered(e.id)
 if(o){filter=o.category;return go('registrations')}
 if(e.state!=='open')return toast('Registration closed.')
 const entry=bag.find(x=>x.i===i)
 eventIndex=i;guests=entry?entry.members.map(g=>({...g})):isTeam(e)?[{id:''}]:[]
 const basis=isTeam(e)?'per team':e.category===1?'per attendee':'per entry'
 show(`<small class="accent">${categories[e.category]} · ${amount(e.fee)} ${basis}</small><h3 id="title">${esc(e.title)}</h3>
 ${e.category===14?'<p>'+esc(includes(e))+'</p>':''}
 <p class="dim small">${esc(e.schedule||'')}</p><div class="formgrid gap">${[['Name','name'],['Email','email'],['Phone','phone'],[user.school?'School':'College','college'],['State','state'],['District','district']].map(([l,k])=>field(l,k,user[k],'readonly',false)).join('')}</div>
 <div class="between gap wrap"><small>Gyanith ID · ${esc(user.uid)}</small>${btn('Edit profile','edit','link small')}</div>
 <div id="members" class="members stack"></div>
 <p class="small dim">${isTeam(e)?'Include everyone before checkout. Follow the event’s team size rules.':e.category===1?'Each attendee receives an individual QR.':'One entry for your Gyanith ID.'}</p>
 <p id="error" class="error gap" role="alert"></p><div class="row actions">${btn('Cancel','close','action')+btn(entry?'Update cart':'Add to cart','add','action gold')}</div>`,true);guestRows()
}
function guestRows(){
 const e=events[eventIndex]
 $('members').innerHTML=guests.map((g,j)=>`<section class="guest"><div class="between"><b class="accent">${isTeam(e)?'Teammate':'Guest'} ${j+1}</b>${btn('Remove','remove:'+j,'danger')}</div>
 ${g.name?`<div class="between wrap"><div><b>${esc(g.name)}</b><br><small>${esc(g.id)}</small></div>${g.ok?'<span class="tag ok">✓ Confirmed</span>':btn('Confirm','confirm:'+j,'action gold')}</div>`:`<label for="g${j}" class="mono">Gyanith ID</label><div class="row"><input id="g${j}" value="${esc(g.id)}" maxlength="20" placeholder="GYN27…" autocomplete="off">${btn('Fetch','fetch:'+j,'action')}</div><small>Your teammate must allow group bookings in their profile.</small>`}</section>`).join('')+((isTeam(e)||e.category===1)&&guests.length<39?btn('+ Add '+(isTeam(e)?'team':'group')+' member','more','action add'):'')
 guests.forEach((g,j)=>{const el=$('g'+j);if(el){el.oninput=()=>{g.id=el.value;$('error').textContent=''};el.onkeydown=ev=>{if(ev.key==='Enter')action('fetch:'+j)}}})
 $('error').textContent=''
}
function cart(){
 if(!bag.length)return '<h2>Cart</h2><p class="gap">Your cart is empty.</p><div class="gap">'+eventsLink()+'</div>'
 const due=total(),pay=due>0&&mode!=='cash'
 const discount=bag.reduce((v,x)=>v+((events[x.i].regularFee||events[x.i].fee)-events[x.i].fee)*(isTeam(events[x.i])?1:x.members.length+1),0)
 return `<h1>Your cart</h1><div class="cartgrid"><div class="stack">${bag.map(x=>{const e=events[x.i];return `<article class="panel stack"><div class="cartline"><div class="grow"><h3>${esc(e.title)}</h3><small class="accent">${isTeam(e)?'One team fee':e.category===14?'Festival pass':(x.members.length+1)+' × '+amount(e.fee)}</small><p class="small dim">${esc(e.schedule||'')}</p></div><h3>${amount(cost(x))}</h3></div>
 <div class="rule between wrap"><p>${[user.name,...x.members.map(g=>g.name)].map(esc).join(' · ')}</p><div class="row">${btn('Edit','join:'+x.i)+btn('Remove','drop:'+x.i,'danger small')}</div></div></article>`}).join('')}${eventsLink('Continue browsing','btn')}</div>
 <section class="panel stack"><h3 class="accent">Order summary</h3><div class="between">Registration fees <b>${amount(due+discount)}</b></div>${discount?'<div class="between accent">Early bird discount <b>−'+amount(discount)+'</b></div>':''}
 <div class="between rule"><b>Total to pay</b><h3>${amount(due)}</h3></div>
 ${due?'<p class="small">Fees are non-refundable. Events may be cancelled. <a href="/terms" target="_blank" rel="noopener">Read terms ↗</a></p>':''}
 ${mode==='test'&&due?'<b class="warn">Test mode · No real bookings or entry QRs</b>':''}
 ${pay?'<div class="swipe" id="swipe"><span class="mono">Swipe to pay ››</span>'+btn(icon('arrow'),'knob','knob','aria-label="Swipe to pay or press Enter"')+'</div>'+btn('Continue without swiping','pay','link small'):btn(due?'Reserve · pay at desk':'Confirm registration','pay','btn primary')}
 <div id="checkoutNote" role="status"></div></section></div>`
}

function swipe(){
 const track=$('swipe'),knob=track.querySelector('button')
 let start=null,x=0;const max=()=>track.clientWidth-63
 knob.onpointerdown=e=>{start=e.clientX;x=0;knob.setPointerCapture(e.pointerId)}
 knob.onpointermove=e=>{if(start===null)return;x=Math.min(max(),Math.max(0,e.clientX-start));knob.style.transform='translateX('+x+'px)';track.firstChild.style.opacity=1-x/max()}
 const reset=()=>{knob.style.transform='';track.firstChild.style.opacity='';start=null}
 knob.onpointercancel=reset
 knob.onpointerup=()=>{if(start===null)return;reset();if(x>=max()*.88)action('pay')}
 knob.onclick=e=>{if(!e.detail)action('pay')}
}

async function finish(note){
 try{await refresh();go('registrations');toast(note)}
 catch{go('registrations');toast('Refresh Registrations to check the latest status.')}
 finally{checkoutBusy=false}
}
async function pay(existing){
 if(checkoutBusy)return
 checkoutBusy=true
 if(!existing&&bag.some(x=>isTeam(events[x.i])&&!x.members.length)){checkoutBusy=false;toast('Edit team entries and confirm all teammates first.');return}
 const due=existing?existing.fee:total(),gateway=existing?'live':mode
 const items=bag.map(x=>({event:events[x.i].id,fee:events[x.i].fee,revision:events[x.i].revision,members:x.members.map(g=>g.id)}))
 if(!existing&&!items.length){checkoutBusy=false;return}
 filter=existing?existing.category:bag.some(x=>events[x.i].category===14)?14:events[bag[0].i].category
 const note=$('checkoutNote')
 if(note)note.textContent='Checking your order…'
 const requiresGateway=due&&gateway!=='cash'
 try{
  if(requiresGateway&&!window.Razorpay)await new Promise((ok,no)=>{
   const s=document.createElement('script');s.src='https://checkout.razorpay.com/v1/checkout.js'
   const timer=setTimeout(()=>{s.remove();no(Error('Razorpay took too long to load.'))},15000)
   s.onload=()=>{clearTimeout(timer);ok()};s.onerror=()=>{clearTimeout(timer);no(Error('Cannot load Razorpay.'))};document.head.append(s)
  })
  const order=existing?await api('resume-order',{id:existing.bookingId}):await api('checkout',{items,total:due,checkout:gateway})
  if(!existing){bag=[];saveCart()}
  if(!requiresGateway)return await finish(order.cash?'Reserved. Pay at the cash desk.':'Registration confirmed')
  if(!order.order_id||order.amount!==due||order.currency!=='INR'||!['live','test'].includes(gateway)||!order.key?.startsWith('rzp_'+gateway+'_'))throw Error('Checkout changed. Check Registrations.')
  const options=gateway==='live'?{config:{display:{blocks:{domesticupi:{name:'UPI',instruments:[{method:'upi'}]}},sequence:['block.domesticupi'],preferences:{show_default_blocks:false}}}}:{}
  let handled=false
  const payment=new Razorpay({...options,key:order.key,amount:due,currency:'INR',order_id:order.order_id,name:'Gyanith',description:order.notes?.purchase,notes:order.notes,prefill:{name:user.name,email:user.email,contact:user.phone},theme:{color:'#087463'},modal:{ondismiss:()=>{if(!handled){handled=true;finish('Checkout closed. Verify the order status before retrying.')}}},handler:async response=>{
   if(handled)return
   handled=true
   try{
    const v=await api('verify',{id:order.id,razorpay_order_id:response.razorpay_order_id,razorpay_payment_id:response.razorpay_payment_id,razorpay_signature:response.razorpay_signature})
    if(v.status!=='paid')throw Error()
    await finish(gateway==='test'?'Test payment only':'Payment confirmed')
   }catch{await finish('Check payment status before paying again.')}
  }})
  payment.on('payment.failed',()=>{if(!handled){handled=true;payment.close();finish('Payment failed. Check your order before retrying.')}})
  payment.open()
 }catch(err){
  checkoutBusy=false
  if(note)note.textContent=err.message
  if(!bag.length||existing)return finish(err.message)
  if(err.message.includes('is full'))for(const x of bag){
   const e=events[x.i]
   if(e.category<4&&err.message.startsWith(e.title))note.insertAdjacentHTML('beforeend',btn('Join waitlist','wait:'+x.i))
  }
  toast(err.message)
 }
}
async function action(key){
 if(checkoutBusy)return
 const [act,arg]=key.split(':'),n=+arg,g=guests[n]
 const error=s=>{if($('error')&&modal.open)$('error').textContent=s;else toast(s)}
 try{
 if(['welcome','login','register','profile','edit','cart'].includes(act))return go(act)
 switch(act){
 case 'logout':await api('signout');bag=[];saveCart();location.replace('/login');break
 case 'registrations':filter=14;await refresh();go('registrations');break
 case 'close':modal.close();break
 case 'copy':await navigator.clipboard.writeText(user.uid);toast('Gyanith ID copied');break
 case 'bell':openBell=!openBell;render();break
 case 'refresh':await refresh();render();toast('Status updated');break
 case 'pending':filter=owners()[0]?.category??14;go('registrations');break
 case 'filter':filter=n;go('registrations');break
 case 'join':join(n);break
 case 'more':guests.push({id:''});guestRows();$('g'+(guests.length-1)).focus();break
 case 'remove':guests.splice(n,1);guestRows();break
 case 'fetch':{
 const id=g.id.trim().toUpperCase()
 if(id===user.uid)return error('You’re already included.')
 if(guests.some(x=>x!==g&&x.id===id))return error('This member is already included.')
 const found=await api('find-participant',{uid:id})
 if(!modal.open||guests[n]!==g||g.id.trim().toUpperCase()!==id)return
 g.name=found.name;g.id=found.uid;guestRows();break}
 case 'confirm':g.ok=true;guestRows();break
 case 'add':{
 const i=eventIndex,e=events[i]
 if(isTeam(e)&&!guests.length)return error('Add at least one teammate.')
 if(guests.some(x=>!x.ok))return error('Fetch and confirm every member before continuing.')
 if(bag.some(x=>x.i!==i&&rights(events[x.i]).some(k=>rights(e).includes(k))))return error('This overlaps another entry in your cart.')
 if(rights(e).some(k=>registered(k)))return error('This item includes an existing registration.')
 bag=bag.filter(x=>x.i!==i).concat({i,members:guests});saveCart();go('cart');break}
 case 'drop':bag=bag.filter(x=>x.i!==n);saveCart();render();break
 case 'pay':await pay();break
 case 'retry':await pay(rows[n]);break
 case 'wait':await api('waitlist',{event:events[n].id});toast('Added to waitlist. No seat reserved.');break
 case 'review':if(confirm('Request a payment review? This does not cancel the order or issue a refund.')){await api('refund-request',{event:rows[n].event});await refresh();render()}break
 }
 }catch(err){error(err.message)}
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b)action(b.dataset.act);else if(openBell&&!e.target.closest('.notice')){openBell=false;render()}})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&openBell){openBell=false;render()}})
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
init()

})()
