import assert from 'node:assert/strict'
import QRCode from 'qrcode'
import {send,run,sleep,wait,snap,errors,base,close} from './browser.mjs'
const qr=await QRCode.toDataURL('PREVIEW-ONLY-NOT-FOR-ENTRY',{scale:9})
function mocks(qr){
 const profile={name:'Asha Kumar',uid:'GYN27DEMO',email:'demo@example.org',phone:'',college:'Example College'}
 const event={id:'demo',title:'Robotics Challenge',state:'open',category:0,format:'Solo',venue:'Science Block',schedule:'13 March 2027 · 10 AM IST',fee:35000}
 const pass={id:'pass01',title:'Maker Pass',includes:['demo'],state:'open',category:14,fee:35000}
 let state='',attempt=0
 const native=window.fetch
 window.fetch=async(path,opts)=>{
  if(path==='/participant-profile'&&location.search==='?signedout')return new Response('{}',{status:401})
  if(path==='/checkout')state='pending'
  if(path==='/verify')state='paid'
  const order={id:'DEMO-BOOKING-27',key:'rzp_live_mock',order_id:'order_demo',amount:35000,currency:'INR'}
  const data={'/participant-profile':{profile,email:profile.email},'/me':{rows:state?[{...pass,event:pass.id,id:'DEMO-ENTRY-27',bookingId:order.id,mode:'live',status:state,resumable:state==='pending',name:profile.name,qr:state==='paid'?qr:null,access:[{...event,available:true}]}]:[]},'/api/events':{events:[event],content:[pass],mode:'live'},'/checkout':order,'/resume-order':order,'/verify':{status:state}}
  if(data[path])return new Response(JSON.stringify(data[path]))
  return native(path,opts)
 }
 window.Razorpay=class{constructor(o){this.o=o}on(k,fn){this.fail=fn}close(){}open(){if(!attempt++)this.fail();else this.o.handler({razorpay_payment_id:'pay_demo27',razorpay_order_id:'order_demo',razorpay_signature:'mock'})}}
}
try{
 await send('Page.enable');await send('Runtime.enable')
 await send('Page.addScriptToEvaluateOnNewDocument',{source:'('+mocks.toString()+')('+JSON.stringify(qr)+')'})
 for(const [device,width,height] of [['pc',1440,960],['phone',390,844]]){
  await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:device==='phone'})
  await send('Emulation.setTouchEmulationEnabled',{enabled:device==='phone'})
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]})
  await send('Page.navigate',{url:base+'/login?signedout'})
  await wait("!!document.querySelector('.landing .glassMark') && getComputedStyle(document.body).backgroundImage.includes('passport-glass.webp')")
  await snap(device+'-login')
  await send('Page.navigate',{url:base+'/?preview=1'})
  await wait("!!document.querySelector('#portStops button[aria-label=\"About Gyanith\"]')")
  await run("document.querySelector('#skip')?.click()")
  await sleep(800)
  await run("document.querySelector('#portStops button[aria-label=\"About Gyanith\"]').click()")
  await wait("!!document.querySelector('#voyage:not(.rising) #afterReel h2')?.offsetWidth && document.querySelector('#afterReel img').naturalWidth>0")
  assert.equal(await run("document.querySelectorAll('#afterReel a[href*=memories]').length"),0)
  await snap(device+'-about')
  await send('Page.navigate',{url:base+'/schedule?preview=1'})
  for(const [path,sel] of [['schedule','.agenda'],['map','.atlas'],['events','gy-directory'],['contact','a[href^=mailto]'],['tickets','.passGrid'],['proshow','.nightSet']]){
   if(path!=='schedule')await run("gyRoutes.go('/"+path+"')")
   await wait("!!document.querySelector('#page "+sel+"')")
   if(path==='schedule'){
    await wait("!!document.querySelector('.tlDays.liquid button[aria-pressed=true]')")
    await wait("!!document.querySelector('#page button[data-tahoe]')")
   }
   await sleep(280)
   const data=await run("({text:document.querySelector('#page').innerText,overflow:document.documentElement.scrollWidth-innerWidth,artists:document.querySelectorAll('.nightSet').length})")
   console.log(device,path,data.overflow,data.text.slice(0,48).replaceAll('\n',' '))
   assert.doesNotMatch(data.text,/shortlist|treasure hunt|change lighting|my stamps|single events|cancelled after payment|memories|announcements|lineup/i)
   if(path==='proshow')assert.equal(data.artists,3)
   if(path==='events'){
    await wait("!!document.querySelector('#festivalBar [data-tahoe]')")
    await wait("!!document.querySelector('gy-directory').shadowRoot?.querySelector('.grid .entry')")
    const directory="document.querySelector('gy-directory').shadowRoot"
    await wait(directory+".querySelector('.categories.liquid') && !!"+directory+".querySelector('button[data-tahoe]')")
   assert.equal(await run(directory+".querySelectorAll('[data-action=save]').length"),0)
   assert.ok(await run(directory+".querySelector('.lightSpeed')!==null"))
   await snap(device+'-events')
   }
   if(path==='contact')assert.match(data.text,/core contacts.*frequently asked questions.*queries/is)
   if(path==='map'){
    await wait("!!document.querySelector('#navigator .exploreMap .expandMap')")
    assert.equal(await run("document.querySelectorAll('#page .liquid,#page [data-tahoe]').length"),0)
    assert.equal(await run("document.querySelectorAll('#festivalBar [data-tahoe],#festivalBar .liquid').length"),0)
   }
   if(['proshow','schedule','tickets','contact','map'].includes(path))await snap(device+'-'+path)
  }
  assert.equal(await run("document.querySelectorAll('#menu,#drawer,.revealNav').length"),0)
  if(device==='phone'){
   await run("document.querySelector('.phoneToggle').click()")
   await wait("document.querySelector('.phoneLinks').offsetHeight>0")
   await snap('phone-menu')
   await run("document.querySelector('.phoneToggle').click()")
  }else assert.equal(await run("document.querySelector('.phoneToggle').offsetWidth"),0)
  await run("document.querySelector('"+(device==='phone'?'.phoneAbout':'.pillLinks a')+"').click()")
  await wait("location.pathname==='/about'")
  assert.ok(await run("[...document.querySelectorAll('#festivalBar a')].filter(a=>a.offsetWidth).every(a=>{const r=a.getBoundingClientRect();return r.width>0&&r.left>=0&&r.right<=innerWidth})"))
  await snap(device+'-navbar')
  await run("localStorage.removeItem('gy27:bookings');gyRoutes.go('/competitions/demo0')")
  const root="document.querySelector('gy-directory')?.shadowRoot"
  for(const selector of ['[data-action=book]','[data-action=confirm]','dialog a.solid']){
   const el=root+"?.querySelector('"+selector+"')"
   await wait("!!"+el)
   await run(el+".click()")
  }
  await wait("location.pathname==='/login' && !!document.querySelector('.ticket .eventTitle')")
  assert.equal(await run("document.querySelector('.ticket .eventTitle').textContent"),'Line Follower')
  await send('Page.navigate',{url:base+'/my'})
  await wait("!!document.querySelector('#cards') && location.pathname==='/login'")
  assert.doesNotMatch(await run('document.body.innerText'),/my schedule|my orders/i)
  await send('Page.navigate',{url:base+'/login?cart=pass01'})
  await wait("!!document.querySelector('[data-act=pay]')")
  await run("document.querySelector('[data-act=pay]').click()")
  await wait("document.body.innerText.includes('Retry payment')")
  assert.equal(await run("!!document.querySelector('.stub img')"),false)
  await run("[...document.querySelectorAll('button')].find(b=>b.textContent==='Retry payment').click()")
  await wait("!!document.querySelector('.receipt')")
  const shownAt=Date.now()
  await wait("!!document.querySelector('.confetti i')")
  assert.equal(await run("document.getElementById('toast').textContent"),'')
  await snap(device+'-receipt')
  assert.equal(await run("document.querySelector('.receiptExit').innerText.toLowerCase()"),'exit')
  if(device==='phone'){
   await run("document.querySelector('.receiptExit').click()")
   assert.equal(await run("document.querySelector('#modal').open"),false)
  }else{
   await sleep(Math.max(0,3500-(Date.now()-shownAt)))
   assert.equal(await run("document.querySelector('#modal').open"),true)
   await wait("!document.querySelector('#modal').open")
   assert.ok(Date.now()-shownAt>=4500)
  }
  await run("document.querySelector('.admit').scrollIntoView({block:'center'})")
  await snap(device+'-ticket')
  await run("document.querySelector('.stub img').click()")
  await wait("!!document.querySelector('dialog[open] .qr')")
  await run("document.querySelector('#modal .close').click();document.querySelector('[data-act=\"filter:0\"]').click()")
  await wait("!!document.querySelector('.admit .eventTitle') && document.querySelector('.admit .eventTitle').textContent==='Robotics Challenge'")
  assert.equal(await run("document.documentElement.scrollWidth>innerWidth"),false)
  console.log(device,'payments, retry, QR, included competition passed')
 }
 assert.deepEqual(errors,[])
}finally{close()}
