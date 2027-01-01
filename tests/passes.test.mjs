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
let failure=0
axios.defaults.adapter=async config=>{
 if(failure)throw {response:{status:failure,data:{error:{}}}}
 if(config.url.endsWith('/orders/order_mock/payments'))return {data:{items:[payment]}}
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
const checkout=await gatewayCall('/register',{...paid,event:'gateway'})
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
const recovery={id:verify.id,order_id:payment.order_id}
payment.captured=true
payment.amount_refunded=0
assert.equal((await gatewayCall('/reconcile-test',recovery)).status,409)
payment.amount=2000
payment.amount_refunded=2000
assert.equal((await gatewayCall('/reconcile-test',recovery)).status,409)
payment.amount_refunded=0
assert.equal((await gatewayCall('/reconcile-test',{...recovery,order_id:'order_wrong'})).status,404)
assert.equal((await gatewayCall('/reconcile-test',recovery)).body.status,'paid')
assert.equal((await gatewayCall('/reconcile-test',recovery)).body.status,'paid')
assert.equal(rows.registrations.get(verify.id).payment,payment.id)
const hook={event:'payment.captured',payload:{payment:{entity:payment}}}
assert.equal((await gatewayCall('/webhook',hook,'wrong')).status,403)
assert.equal((await gatewayCall('/webhook',hook,sign('hook',JSON.stringify(hook)))).status,200)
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

const realNow=Date.now
Date.now=()=>Date.parse('2027-01-01T00:00:00Z')
try{
Object.assign(process.env,{RAZORPAY_LIVE_KEY_ID:'rzp_live_dummy',RAZORPAY_LIVE_KEY_SECRET:'dummy',ALLOW_LIVE:'yes',UPI_ORDER_BUDGET_PAISE:'2000'})
rows.activity.get('gateway_mode').subject='live'
const liveMock=(await import('../server/main.mjs?guard-test')).default
const liveCall=(path,data)=>liveMock({req:{method:'POST',path,bodyText:JSON.stringify(data),headers:{cookie:member,origin:process.env.PUBLIC_ORIGIN,'content-type':'application/json','x-appwrite-key':'stub'}},res:{json:reply},error:console.error})
const attempt=event=>liveCall('/register',{...paid,email:'next@example.org',event})
for(const name of ['upi1','upi2','upi3'])rows.events.set(name,{...rows.events.get('paid'),$id:name})
failure=401
assert.equal((await attempt('upi1')).status,401)
failure=0
assert.equal([...rows.activity.values()].filter(x=>x.kind==='order_rejected').length,1)
const attempts=await Promise.all(['upi1','upi2'].map(attempt))
assert.deepEqual(attempts.map(x=>x.status).sort(),[200,409])
const confirmData={...verify,id:attempts.find(x=>x.status===200).body.id}
Object.assign(payment,{method:'card',international:false,upi:{payer_account_type:'bank_account'}})
assert.equal((await liveCall('/verify',confirmData)).status,409)
payment.method='upi'
payment.upi.payer_account_type='credit_card'
payment.international=true
assert.equal((await liveCall('/verify',confirmData)).status,409)
payment.upi.payer_account_type='bank_account'
payment.international=true
assert.equal((await liveCall('/verify',confirmData)).status,409)
payment.international=false
payment.upi.payer_account_type='credit_card'
// Simulate a captured order whose payment callback never reached the server.
const recoveredLive=await liveCall('/me',{})
assert.equal(recoveredLive.status,200)
assert.equal(rows.registrations.get(confirmData.id).status,'paid')
assert.ok(recoveredLive.body.rows.some(r=>r.mode==='live'&&r.status==='paid'&&r.qr))
const storedBefore=JSON.stringify(rows.registrations.get(confirmData.id))
assert.equal((await liveCall('/verify',confirmData)).body.status,'paid')
assert.equal(JSON.stringify(rows.registrations.get(confirmData.id)),storedBefore)
Date.now=()=>Date.parse('2027-03-21T00:00:01+05:30')
assert.equal((await attempt('upi3')).body.error,'Online payments closed.')
console.log('Mock UPI, foreign payment, concurrent credit cap and expiry checks passed')
}finally{Date.now=realNow}
