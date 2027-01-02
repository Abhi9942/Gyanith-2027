import assert from 'node:assert/strict'
import {displayItems,displayContent} from '../server/display.mjs'
import {send,run,wait,snap,errors,base,close} from './browser.mjs'
function fixture(entries,content){
 window.notes=[]
 const warn=console.warn
 console.warn=(...items)=>{window.notes.push(String(items[0]?.stack||items[0]));warn(...items)}
 const real=window.fetch
 const demo={display:true,mode:'live',events:entries.filter(e=>e.category<4),content:[...content,...entries.filter(e=>e.category===14)]}
 // Run long timers on demand, past the five-second feed reuse window.
 if(location.pathname==='/events'){
  const interval=window.setInterval,now=Date.now,timers=[]
  let elapsed=0
  Date.now=()=>now()+elapsed
  window.setInterval=(fn,ms,...args)=>{
   if(ms>=10000)timers.push(()=>fn(...args))
   return interval(fn,ms,...args)
  }
  window.tickCatalogue=()=>{elapsed+=60000;for(const tick of timers)tick()}
  window.changeMode=()=>{demo.mode='test'}
 }
 window.feedReads=0
 const booking={id:'a'.repeat(32),name:'Test Student',event:entries[0].id,title:entries[0].title,college:'Alpha',fee:100,mode:'live',status:'paid',net:100,refunded:0,created:'2027-01-01'}
 const admin={role:'admin',roles:['admin'],events:[],rows:[booking],grants:[],logs:[],mode:'live',configured:['live'],display:false,next:'page2'}
 window.confirm=()=>true
 window.fetch=async(url,opts)=>{
  const b=opts?.body?JSON.parse(opts.body):{}
  if(url==='/api/events'){window.feedReads++;return Response.json(demo)}
  if(url==='/identity')return Response.json({},{status:401})
  if(url==='/dashboard'){
   if(location.search==='?staff'){
    const roles=['finance','boarding','gate','team'],role=b.desk||'finance'
    const response={roles,role,events:[],logs:[],rows:[],mode:'off'}
    if(role==='finance')response.deskRows=[booking]
    else if(role==='team')response.scope=[7]
    else response.gate=true
    return Response.json(response)
   }
   if(b.after)return Response.json({role:'admin',next:null,rows:[{...booking,id:'b'.repeat(32),college:'Beta',net:60,refunded:40,status:'review',refundState:'Partial refund'}]})
   return Response.json(admin)
  }
  if(url==='/staff-access'){admin.grants=b.roles.length?[b]:[];return Response.json({ok:true})}
  if(url==='/display-mode'){admin.display=b.enabled;return Response.json({ok:true})}
  if(url==='/lookup')return Response.json({name:'Jane',title:'Demo',valid:true})
  return real(url,opts)
 }
}
try{
 await send('Page.enable');await send('Runtime.enable')
 await send('Page.addScriptToEvaluateOnNewDocument',{source:'('+fixture.toString()+')('+JSON.stringify(displayItems)+','+JSON.stringify(displayContent)+')'})
 for(const [width,height] of [[390,844],[1440,960]]){
  await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<500})
  const go=path=>send('Page.navigate',{url:base+path})
  await go('/admin')
  await wait("document.querySelector('#people .net b')?.textContent==='₹1.6'")
  await run("document.querySelector('#college').value='beta';document.querySelector('#college').dispatchEvent(new Event('input'))")
  assert.equal(await run("document.querySelector('#people .net b').textContent"),'₹0.6')
  await run("document.querySelector('#displayMode').click()")
  await wait("document.querySelector('#displayMode').getAttribute('aria-pressed')==='true'")
  await run("document.querySelector('#accessTitle').click()")
  await snap('admin-'+width)
  assert.equal(await run('document.documentElement.scrollWidth>innerWidth'),false)
  await run("document.querySelector('[name=staffEmail]').value='helper@example.org';document.querySelector('[value=gate]').click();document.querySelector('#accessForm').requestSubmit()")
  await wait("document.querySelector('#grants').textContent.includes('helper@example.org')")
  await run("document.querySelector('#grants button:last-child').click()")
  await wait("!document.querySelector('#grants').textContent")
  await go('/admin?staff')
  await wait("document.querySelector('#deskRows')?.innerText.includes('Alpha')")
  assert.equal(await run("document.querySelector('#ownerTools').hidden"),true)
  const desk=key=>run("document.querySelector('#switchDesk').value='"+key+"';document.querySelector('#switchDesk').dispatchEvent(new Event('change'))")
  await desk('boarding')
  await wait("!!document.querySelector('#gateBox')?.offsetWidth")
  await run("document.querySelector('#reference').value='abc';document.querySelector('#lookup').click()")
  await wait("document.querySelector('#result').textContent.includes('Jane')")
  assert.equal(await run("document.querySelector('#admit').hidden"),true)
  await desk('team')
  await wait("!!document.querySelector('#catalog')?.offsetWidth")
  await run("document.querySelector('#add').click()")
  await wait("document.querySelector('dialog').open && !document.querySelector('#crewFields').hidden")
  await go('/events')
  await wait("document.querySelector('gy-directory')?.shadowRoot?.querySelector('.entry')?.innerText.includes('₹1')")
  const checkIdle=async path=>{
   const reads=await run('feedReads')
   assert.ok(reads>0)
   assert.equal(await run('tickCatalogue();feedReads'),reads,path+' should stay idle')
   assert.equal(await run("document.dispatchEvent(new Event('visibilitychange'));feedReads"),reads+1,path+' should refresh once on return')
  }
  await checkIdle('/events')
  assert.equal(await run("performance.getEntriesByType('resource').filter(e=>e.name.includes('three-170')).length"),0)
  await run("gyRoutes.go('/tickets')")
  await wait("document.querySelectorAll('.passGrid [data-booking]').length===3")
  await run("gyRoutes.go('/team')")
  await wait("!!document.querySelector('gy-roster')?.shadowRoot?.querySelector('article')")
  await checkIdle('/team')
  await snap('team-'+width)
  await run("gyRoutes.go('/schedule')")
  await wait("!!document.querySelector('.agenda input')")
  await run("document.querySelector('.agenda input').value='robot';changeMode()")
  await checkIdle('/schedule')
  await wait("document.querySelector('#publicDemo')?.textContent.includes('Test only')")
  assert.equal(await run("document.querySelector('.agenda input').value"),'robot')
  await run("gyRoutes.go('/sponsors')")
  await wait("!!document.querySelector('.tierWall')")
  assert.equal(await run("document.documentElement.scrollWidth>innerWidth"),false)
  console.log(width,'dashboard pagination, filters, grants, desks, ₹1 catalogue, team and sponsors passed')
 }
 assert.deepEqual(errors,[])
 }catch(err){
 console.error(await run('({notes:window.notes,grid:document.querySelector("gy-directory")?.shadowRoot?.querySelector(".grid")?.innerHTML.slice(0,240),route:location.pathname,ready:document.readyState,flag:document.querySelector("#publicDemo")?.textContent,host:document.querySelector("gy-directory")?.shadowRoot?.textContent.slice(-350),assets:performance.getEntriesByType("resource").filter(e=>e.name.includes(".js?")).map(x=>[x.name,x.responseStatus,x.decodedBodySize])})'))
 await snap('failure')
 throw err
}finally{close()}
