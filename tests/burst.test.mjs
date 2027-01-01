import {staffFixture} from './staff-fixture.mjs'
import {ownerEmail} from '../server/staff.mjs'
import assert from 'node:assert/strict'
import {TablesDB,Account} from 'node-appwrite'
import main from '../server/main.mjs'
Object.assign(process.env,{APPWRITE_FUNCTION_API_ENDPOINT:'https://example.invalid/v1',APPWRITE_FUNCTION_PROJECT_ID:'test',PUBLIC_ORIGIN:'https://festival.invalid',ADMIN_USER_IDS:'admin',emailVerification:true})
const rows={activity:new Map(),events:new Map(),registrations:new Map()}
TablesDB.prototype.listRows=async({tableId,queries})=>({rows:[...rows[tableId].values()].filter(r=>queries.every(q=>{const f=JSON.parse(q);return f.method!=='equal'||f.values.includes(r[f.attribute])}))})
TablesDB.prototype.getRow=async({tableId,rowId})=>rows[tableId].get(rowId)
TablesDB.prototype.createRow=async({tableId,rowId,data})=>{
 if(rows[tableId].has(rowId))throw {code:409}
 rows[tableId].set(rowId,{$id:rowId,...data})
}
let actor='admin'
Account.prototype.get=async function(){return {$id:actor,email:this.client.config.session==='stub'?(actor==='admin'?ownerEmail:actor+'@example.org'):'test@example.org',emailVerification:true}}
Account.prototype.createEmailToken=async()=>({$id:'otp'})
Account.prototype.createSession=async()=>({secret:'test'})
TablesDB.prototype.updateRow=async({tableId,rowId,data})=>Object.assign(rows[tableId].get(rowId),data)
const member='__Host-participant=test'
const reply=(body,status)=>({body,status})
async function call(path,data,cookie=''){
 return main({req:{path,method:data?'POST':'GET',headers:{cookie,origin:process.env.PUBLIC_ORIGIN,'content-type':'application/json','x-appwrite-key':'stub'},bodyText:JSON.stringify(data)},res:{json:reply,text:reply},error:console.error})
}
// Page and asset checks are in smoke.mjs.
assert.equal((await call('/dashboard',{})).status,401)
const cookie='__Host-gyanith=stub'
// Model previously completed MFA for the identities used in this fixture.
staffFixture(rows.activity,'admin')
staffFixture(rows.activity,'gate',['gate'])
staffFixture(rows.activity,'organiser',['support'])
assert.equal((await call('/save',{category:1,title:'Demo',details:'Test',schedule:'',venue:'',fee:0,state:'open'},cookie)).status,200)
let event=(await call('/api/events')).body.events[0].id
const booking={event,name:'Test',email:'test@example.org',college:'Demo',phone:'0000000000',fee:0}
assert.equal((await call('/register',booking,member)).status,200)
assert.equal((await call('/register',booking,member)).status,409)
assert.equal((await call('/dashboard',{},cookie)).status,200)
assert.equal(rows.registrations.size,1)

assert.equal((await call('/register',booking)).status,401)
assert.equal((await call('/register',{...booking,email:'fake@example.com'},member)).status,400)
assert.equal((await call('/code',{email:booking.email})).status,410)
assert.equal((await call('/confirm',{})).status,400)
const pass=(await call('/me',{},member)).body.rows[0]
assert.match(pass.qr,/^data:image/)
process.env.GATE_USER_IDS='gate'
actor='gate'
assert.equal((await call('/dashboard',{},cookie)).body.rows.length,0)
assert.equal((await call('/save',{},cookie)).status,403)
assert.equal((await call('/admit',{id:pass.id},cookie)).status,200)
assert.equal((await call('/admit',{id:pass.id},cookie)).status,409)
actor='admin'
rows.events.set('paid',{...rows.events.get(event),$id:'paid',fee:2000})
const paid={...booking,event:'paid',fee:2000}
assert.equal((await call('/register',paid,member)).status,400)
process.env.CASH_DESK='yes'
const order=await call('/register',paid,member)
assert.ok(order.body.cash)
const pending=(await call('/me',{},member)).body.rows[1]
assert.equal(pending.qr,null)
assert.equal((await call('/admit',{id:pending.id},cookie)).status,409)
const receipt={id:order.body.id,fee:2000}
assert.equal((await call('/collect',receipt,cookie)).status,200)
assert.equal((await call('/collect',receipt,cookie)).status,403)
assert.ok((await call('/me',{},member)).body.rows[1].qr)
console.log('Mock workflow passed')

import {createHmac} from 'node:crypto'
rows.activity.set('gateway_mode',{$id:'gateway_mode',kind:'gateway',subject:'test'})
Object.assign(process.env,{ENABLE_GATEWAY:'yes',RAZORPAY_KEY_ID:'rzp_test_dummy',RAZORPAY_KEY_SECRET:'dummy',RAZORPAY_WEBHOOK_SECRET:'hook'})
import {createRequire} from 'node:module'
const axios=createRequire(import.meta.url)('axios')
let failure=0,ordersIssued=0
axios.defaults.adapter=async config=>{
 assert.equal(config.timeout,5000)
 if(config.method==='post'&&config.url.endsWith('/orders'))ordersIssued++
 if(failure)throw {response:{status:failure,data:{error:{}}}}
 return {data:config.url.endsWith('/orders')?{...payment,id:payment.order_id}:payment}
}
const gatewayMain=(await import('../server/main.mjs?test')).default
TablesDB.prototype.deleteRow=async({tableId,rowId})=>rows[tableId].delete(rowId)
import {mockTransactions} from './mock-transactions.mjs'
mockTransactions(TablesDB,rows)
const payment={amount:2000,currency:'INR',status:'captured',id:'pay_mock',order_id:'order_mock'}

const sign=(k,v)=>createHmac('sha256',k).update(v).digest('hex')
function gatewayCall(path,data,signature){
const bodyText=JSON.stringify(data)
return gatewayMain({req:{method:'POST',path,bodyText,headers:{cookie:member,origin:process.env.PUBLIC_ORIGIN,'content-type':'application/json','x-appwrite-key':'stub','x-razorpay-signature':signature}},res:{json:reply},error:console.error})}
rows.events.set('gateway',{...rows.events.get('paid'),$id:'gateway'})
rows.events.set('tiny',{...rows.events.get('paid'),$id:'tiny',fee:99})
assert.equal((await gatewayCall('/register',{...paid,event:'tiny',fee:99})).status,400)
const attempts=await Promise.all(Array.from({length:5},()=>gatewayCall('/register',{...paid,event:'gateway'})))
const checkout=attempts.find(x=>x.status===200)
assert.ok(checkout)
assert.equal(ordersIssued,1)
assert.ok(attempts.every(x=>x.status===409||x.body.order===checkout.body.order))
assert.equal((await gatewayCall('/register',{...paid,event:'gateway'})).body.order,checkout.body.order)
assert.equal(ordersIssued,1)
assert.equal(checkout.body.order,payment.order_id)
assert.equal(checkout.body.currency,'INR')
assert.equal(checkout.body.order_id,payment.order_id)
const verify={id:checkout.body.id,razorpay_order_id:payment.order_id,razorpay_payment_id:payment.id,razorpay_signature:'wrong'}
assert.equal((await gatewayCall('/verify',verify)).status,400)
for(const field of Object.keys(verify))assert.equal((await gatewayCall('/verify',{...verify,[field]:undefined})).status,400)
assert.equal(rows.registrations.get(verify.id).status,'pending')
verify.razorpay_signature=sign('dummy','order_mock|pay_mock')
assert.equal((await gatewayCall('/verify',{...verify,razorpay_order_id:'order_other'})).status,400)
for(failure of [401,502])assert.equal((await gatewayCall('/verify',verify)).status,failure===401?401:500)
failure=0
payment.amount=1
assert.equal((await gatewayCall('/verify',verify)).status,409)
payment.amount=2000
const hook={event:'payment.captured',payload:{payment:{entity:payment}}}
assert.equal((await gatewayCall('/webhook',hook,'wrong')).status,403)
const deliver=data=>gatewayCall('/webhook',data,sign('hook',JSON.stringify(data)))
const earlyRefund={event:'refund.processed',payload:{refund:{entity:{id:'rfnd_early',payment_id:payment.id,amount:payment.amount}}}}
assert.equal((await deliver(earlyRefund)).status,409)
const previousUser=Account.prototype.get
Account.prototype.get=async()=>({$id:'other',email:'other@example.com',emailVerification:true})
assert.equal((await gatewayCall('/verify',verify)).status,404)
Account.prototype.get=previousUser
const callbacks=await Promise.all([gatewayCall('/verify',verify),...Array.from({length:6},()=>deliver(hook))])
assert.ok(callbacks.every(x=>x.status===200))
const countKind=k=>[...rows.activity.values()].filter(a=>a.kind===k).length
assert.equal(countKind('capture_order'),1)
assert.equal(countKind('capture_pay'),1)
assert.equal((await deliver({...hook,payload:{payment:{entity:{...payment,id:'pay_other'}}}})).status,409)
assert.equal(rows.registrations.get(verify.id).status,'paid')
assert.equal((await gatewayCall('/verify',verify)).body.status,'paid')
assert.equal((await gatewayCall('/me',{})).body.rows.at(-1).qr,null)
console.log('Mock gateway passed')


actor='admin'
for(const n of ['aa','bb','cc']) rows.events.set(n,{...rows.events.get(event),$id:n,title:n,details:n==='bb'?'Test\n@gy:{"limit":1}':'Test'})
const plan={slot:'1',title:'Weekend',details:'Two events',fee:0,state:'open',includes:['aa','bb']}
assert.equal((await call('/save-pass',{...plan,slot:'4'},cookie)).status,400)
assert.equal((await call('/save-pass',{...plan,includes:['missing']},cookie)).status,400)
assert.equal((await call('/save-pass',plan,cookie)).status,200)
const passDef=(await call('/api/events')).body.content.find(p=>p.category===14)
const request={...booking,event:passDef.id,revision:passDef.revision}
assert.equal((await call('/register',{...request,revision:'old'},member)).status,409)
assert.equal((await call('/register',request,member)).status,200)
assert.equal((await call('/register',{...booking,event:'aa'},member)).status,409)
const ticket=(await call('/me',{},member)).body.rows.find(r=>r.event===passDef.id)
assert.equal(ticket.access.length,2);assert.match(ticket.qr,/^data:image/)
const qr={id:ticket.id}
actor='gate'
assert.equal((await call('/save-pass',plan,cookie)).status,403)
assert.equal((await call('/lookup',qr,cookie)).body.access.length,2)
assert.equal((await call('/admit',qr,cookie)).status,403)
assert.equal((await call('/admit',{...qr,event:'cc'},cookie)).status,403)
assert.equal((await call('/admit',{...qr,event:'aa'},cookie)).status,200)
assert.equal((await call('/admit',{...qr,event:'aa'},cookie)).status,409)
assert.equal((await call('/lookup',qr,cookie)).body.access[1].entered,false)
assert.equal((await call('/admit',{...qr,event:'bb'},cookie)).status,200)
assert.equal((await call('/lookup',qr,cookie)).body.entered,true)
actor='admin'
assert.equal((await call('/save-pass',{...plan,state:'closed'},cookie)).status,200)
assert.equal((await call('/save-pass',{...plan,includes:['cc']},cookie)).status,409)
assert.equal((await call('/delete',{id:'aa'},cookie)).status,409)
Account.prototype.get=async()=>({$id:'visitor',email:'next@example.org',emailVerification:true})
assert.equal((await call('/register',{...booking,email:'next@example.org',event:'bb'},member)).status,409)
console.log('Pass issuance, QR, eligibility, seat limits, multi-gate entry and duplicate checks passed')
assert.equal((await call('/waitlist',{event:'bb'},member)).status,200)
assert.deepEqual((await call('/me',{},member)).body.waiting,['bb'])
assert.equal((await call('/waitlist',{event:'bb',leave:true},member)).status,200)
assert.deepEqual((await call('/me',{},member)).body.waiting,[])
const userAs=(id,email)=>{Account.prototype.get=async()=>({$id:id,email,emailVerification:true})}
userAs('starter','test@example.org')
for(const details of ['Unspecified','Solo\n@gy:{"format":"Solo"}']){
 rows.events.get('aa').details=details
 for(const action of [{create:true},{invite:'ABCDEFGH'}])assert.equal((await call('/team',{event:'aa',...action},member)).status,400)
}
rows.events.get('aa').details='Team event\n@gy:{"format":"Team"}'
const createdTeam=await call('/team',{event:'aa',create:true},member)
assert.equal(createdTeam.status,200)
userAs('visitor','next@example.org')
assert.equal((await call('/register',{...booking,email:'next@example.org',event:'aa'},member)).status,200)
assert.equal((await call('/team',{event:'aa',invite:createdTeam.body.code},member)).status,200)
const meTeam=(await call('/me',{},member)).body.rows.find(x=>x.event==='aa')
assert.equal(meTeam.people.length,2)
assert.equal(meTeam.captain,false)
userAs('starter','test@example.org')
const memberInfo=(await call('/me',{},member)).body.rows.find(x=>x.event===passDef.id).access.find(x=>x.id==='aa')
assert.equal((await call('/team',{event:'aa',remove:memberInfo.people.find(x=>!x.self).key},member)).status,200)
assert.equal((await gatewayCall('/refund-request',{event:'gateway'})).status,200)
const refund={event:'refund.processed',payload:{refund:{entity:{id:'rfnd_mock',amount:payment.amount,payment_id:payment.id}}}}
assert.equal((await gatewayCall('/webhook',refund,'bad')).status,403)
const part=(id,amount)=>({event:'refund.processed',payload:{refund:{entity:{id,amount,payment_id:payment.id}}}})
const seat={$id:'seat_test',kind:'seat',subject:'gateway',actor:verify.id}
rows.activity.set(seat.$id,seat)
TablesDB.prototype.failCommit=true
assert.equal((await deliver(refund)).status,500)
assert.equal(rows.registrations.get(verify.id).status,'paid')
assert.equal(countKind('refund_done'),0)
assert.ok(rows.activity.has(seat.$id))
const one=part('rfnd_one',500),two=part('rfnd_two',1500)
const fullSnapshot=structuredClone(rows)
const duplicateFull=await Promise.all([deliver(refund),deliver(refund),deliver(refund)])
assert.ok(duplicateFull.every(x=>x.status===200))
assert.equal(countKind('refund_done'),1)
assert.equal(rows.registrations.get(verify.id).status,'refunded')
assert.ok(!rows.activity.has(seat.$id))
Object.assign(rows,fullSnapshot)
const results=await Promise.all([deliver(one),deliver(two),deliver(one),deliver(two)])
assert.ok(results.every(x=>x.status===200))
assert.equal(countKind('refund_done'),2)
assert.equal(rows.registrations.get(verify.id).status,'refunded')
assert.ok(!rows.activity.has(seat.$id))
rows.activity.set(seat.$id,seat)
assert.equal((await deliver(two)).status,200)
assert.ok(rows.activity.has(seat.$id))
assert.equal((await deliver(hook)).status,200)
assert.equal(rows.registrations.get(verify.id).status,'refunded')
assert.equal((await deliver(part('rfnd_one',100))).status,409)
console.log('Concurrent capture, rollback, split refunds and replay tests passed')
assert.equal((await gatewayCall('/me',{})).body.rows.find(r=>r.event==='gateway').status,'refunded')
process.env.COMMITTEE_SCOPES=JSON.stringify({organiser:[8]})
userAs('organiser','organiser@example.org')
const info=await call('/dashboard',{},cookie)
assert.equal(info.status,200);assert.equal(info.body.rows.length,0)
assert.equal((await call('/lookup',qr,cookie)).status,403)
const item={category:8,title:'How do I register?',details:'Open the event page.',fee:0,schedule:'',venue:'',state:'closed'}
assert.equal((await call('/save',{...item,id:'aa'},cookie)).status,403)
assert.equal((await call('/save',item,cookie)).status,200)
for(const category of [4,5,10])assert.equal((await call('/save',{...item,category},cookie)).status,403)
assert.equal((await call('/save',{...item,category:1},cookie)).status,403)
const original=TablesDB.prototype.listRows
let reads=0
TablesDB.prototype.listRows=async function(opts){reads++;await new Promise(r=>setTimeout(r,25));return original.call(this,opts)}
for(let i=0;i<5;i++){
 const start=performance.now()
 const results=await Promise.all(Array.from({length:500},()=>call('/api/events')))
 assert.ok(results.every(r=>r.status===200&&r.body.events.some(e=>e.id===event)))
 console.log('500 public catalogue requests',Math.round(performance.now()-start),'ms')
}
assert.equal(reads,10) // five catalogue queries and five coalesced settings queries
console.log('2500 catalogue responses, mock DB reads',reads)

