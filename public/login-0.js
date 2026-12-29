
const $=q=>document.querySelector(q),msg=$('#msg')
const params=new URLSearchParams(location.search)
const mail=$('#mail'),code=$('#code'),submit=$('#submitAuth'),retry=$('#switchMode'),notice=$('#notice')
let busy=false,until=Number(sessionStorage.otpUntil)||0
function tick(){
 const seconds=Math.max(0,Math.ceil((until-Date.now())/1000))
 retry.disabled=busy||seconds>0
 submit.disabled=busy||(code.disabled&&seconds>0)
 retry.textContent=seconds?'Resend in '+seconds+'s':'Resend code'
 submit.textContent=!code.disabled?'Verify code →':seconds?'Retry in '+seconds+'s':'Send code →'
}
function step(sent){
 $('#codeRow').hidden=retry.hidden=code.disabled=!sent
 code.value=''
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
 sessionStorage.otpChallenge=JSON.stringify({email:mail.value.trim(),until:Date.now()+900000});step(true);code.focus();notice.textContent='Check your inbox and spam folder.'
 }else{await api('confirm',{code:code.value});sessionStorage.removeItem('otpChallenge');sessionStorage.removeItem('otpUntil');location.reload()}
 }catch(e){notice.textContent=e.message;if(e.status===429&&send)sessionStorage.otpUntil=until=Date.now()+60000}
 finally{busy=false;mail.readOnly=false;tick()}
}
$('#auth').onsubmit=e=>{e.preventDefault();attempt(code.disabled)}
retry.onclick=()=>attempt(true)
try{
 const challenge=JSON.parse(sessionStorage.otpChallenge||'null')
 if(challenge?.until>Date.now()){mail.value=challenge.email;step(true);notice.textContent='Enter the emailed code or edit the address.'}
}catch{}
tick();setInterval(tick,500)
async function signIn(){
 $('#signin').hidden=false
 msg.textContent=''
 const note=$('#googleNote')
 note.textContent='Loading Google sign-in…'
 const script=document.createElement('script')
 script.src='https://accounts.google.com/gsi/client'
 script.async=true
 const loaded=new Promise((resolve,reject)=>{
  script.onload=resolve;script.onerror=reject;setTimeout(()=>reject(Error('timeout')),15000)
 })
 document.head.append(script)
 try{
  const [{nonce,clientId}]=await Promise.all([api('google-start'),loaded])
  google.accounts.id.initialize({client_id:clientId,nonce,auto_select:false,callback:async response=>{
   msg.textContent='Checking your account…'
   try{await api('google-login',{credential:response.credential});location.reload()}
   catch(e){msg.textContent=e.message+' Refresh to try again.'}
  }})
  google.accounts.id.renderButton($('#googleButton'),{type:'standard',theme:'filled_black',size:'large',shape:'pill',text:'continue_with',width:Math.min(320,$('#signin').clientWidth)})
  note.textContent=''
  setTimeout(()=>{if(!$('#googleButton iframe')?.offsetHeight&&!$('#googleButton button'))note.textContent='If Google is unavailable, use email below.'},6000)
 }catch{note.textContent='Google is unavailable. Use email below.'}
}
async function api(path,data={}){
const r=await fetch('/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
const d=await r.json()
if(!r.ok)throw Object.assign(Error(d.error),{status:r.status})
return d}
$('#out').onclick=()=>api('signout').then(()=>location.replace('/login')).catch(e=>msg.textContent=e.message)
api('me').then(({email,rows})=>{
const event=new URLSearchParams(location.search).get('event')
if(event)return location.replace('/?book='+encodeURIComponent(event))
$('h1').textContent='Passport';$('#intro').hidden=true;$('section').hidden=false
msg.textContent=rows.length?'Show your QR code at the event entrance.':'No registrations yet.'
const filters=document.createElement('div')
filters.style='display:flex;gap:8px;flex-wrap:wrap;margin:20px 0'
const switchView=key=>{
 document.querySelectorAll('#cards article[data-view]').forEach(el=>el.hidden=key!=='All'&&el.dataset.view!==key)
 for(const button of filters.children){button.setAttribute('aria-pressed',String(button.dataset.view===key));button.style.opacity=button.dataset.view===key?'1':'.65'}
}
for(const key of ['All','Entry QR','Pending','Other']){
 const count=rows.filter(r=>key==='All'||key===(r.qr?'Entry QR':r.status==='pending'?'Pending':'Other')).length
 if(!count)continue
 const choice=document.createElement('button');choice.className='alt';choice.dataset.view=key;choice.textContent=key+' · '+count;choice.onclick=()=>switchView(key);filters.append(choice)
}
$('#cards').before(filters)
const badges=rows.flatMap(r=>r.access?.length?r.access:[r]).filter(r=>r.entered)
const passport=document.createElement('article');passport.className="passportCover";passport.textContent='Attendance · '+badges.length+' check-ins  ';const seals=document.createElement('div');seals.className='seals'
for(const badge of badges){const seal=document.createElement('span');seal.textContent=badge.title;seals.append(seal)}
if(!badges.length)seals.textContent='Collect your first stamp when staff scan your pass at an event.'
passport.append(seals);if(badges.length)$('#cards').after(passport)
for(const r of rows){
const card=document.createElement('article');card.dataset.view=r.qr?'Entry QR':r.status==='pending'?'Pending':'Other'
function line(tag,value){let el=document.createElement(tag);el.textContent=value;card.append(el);return el}
line('small',r.mode.toUpperCase()+' / '+r.status.toUpperCase())
line('h2',r.title);line('p',[r.schedule,r.venue,r.fee?'₹'+r.fee/100:'Free'].filter(Boolean).join(' · '))
if(r.qr){let img=line('img','');img.alt='Entry QR code';img.src=r.qr
 const expand=line('button','Enlarge QR')
 expand.onclick=()=>{
 const dlg=document.createElement('dialog');dlg.className='scan'
 const title=document.createElement('h2');title.textContent=r.title
 const close=document.createElement('button');close.textContent='Close';close.onclick=()=>dlg.close()
 dlg.append(title,img.cloneNode(),close);document.body.append(dlg);dlg.onclose=()=>dlg.remove();dlg.showModal()
 }}
else if(r.mode==='live'&&r.status==='pending'){
 line('p','Payment pending. If you were charged, check the status before retrying.')
 line('button','Check payment status').onclick=()=>location.reload()
 if(r.resumable)line('button','Resume this order').onclick=()=>location.assign('/?resume=1&book='+encodeURIComponent(r.event))
}
else line('p',r.mode==='cash'&&r.status==='pending'?'Pay at the desk and refresh this page.':'No valid entry pass. Contact organisers before retrying payment.')
if(r.status==='paid'){
 if(r.requested)line('p','Refund request sent to the organisers. Your order status will update after review.')
 else{
 const ask=line('button','Report a payment issue')
 ask.className='alt'
 ask.onclick=async()=>{
 if(!confirm('Fees are non-refundable. Request an exception review? This does not cancel the booking or move money.'))return
 ask.disabled=true
 try{await api('refund-request',{event:r.event});ask.textContent='Review requested'}catch(e){ask.disabled=false;ask.textContent=e.message}
 }
 }
}
if(r.access?.length){
 line('small','ONE QR · SHOW AT EACH EVENT')
 for(const item of r.access){line('p',(item.entered?'✓ Checked in':item.available?'○ Included':'Unavailable')+' · '+[item.title,item.schedule,item.venue].filter(Boolean).join(' · '));showTeam({...item,event:item.id},!!r.qr&&item.available)}
 line('code',r.id);$('#cards').append(card);continue
}
showTeam(r,!!r.qr)
function showTeam(r,confirmed){
const teamBox=document.createElement('div')
if(r.format&&r.category<=2)line('p',r.format+' entry')
if(confirmed&&r.format==='Team'&&r.category<=2){
teamBox.className='team';const heading=document.createElement('b');heading.textContent=r.title+' · Team';teamBox.append(heading)
function command(title,fn){let btn=document.createElement('button');btn.textContent=title;btn.className='alt';btn.onclick=async()=>{try{let body=fn();if(!body)return;btn.disabled=true;await api('team',{event:r.event,...body});location.reload()}catch(e){btn.disabled=false;msg.textContent=e.message;teamBox.prepend(e.message+' ')}};teamBox.append(btn)}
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
teamBox.append('Each teammate registers separately. Create one team and share its code, or join with a code. ')
command('Create team',()=>({create:true}))
command('Join with code',()=>{let invite=prompt('Enter your team’s invite code');return invite?{invite}:null})
}
card.append(teamBox)
}
}
if(r.entered){
line('b','✦  Attendance badge earned')
const print=line('button','Print or save certificate')
print.onclick=()=>{
const sheet=$('#certificate')
sheet.replaceChildren()
for(const [tag,value] of [['small','GYANITH 2027   /   NIT PUDUCHERRY'],['h1','Certificate of participation'],['p','This certifies that'],['h2',r.name],['p','checked in for'],['h2',r.title],['p',[r.schedule,r.venue,'Karaikal'].filter(Boolean).join(' · ')],['small','Gyanith digital attendance record']]){
const node=document.createElement(tag);node.textContent=value;sheet.append(node)}
window.print()}
}
line('code',r.id);$('#cards').append(card)};switchView(rows.some(r=>r.qr)?'Entry QR':'All');if(filters.children.length<=2)filters.hidden=true
}).catch(e=>{if(e.status===401)signIn();else msg.textContent=e.message})
