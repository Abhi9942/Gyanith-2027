import assert from 'node:assert/strict'
import {createHmac} from 'node:crypto'
import {createRequire} from 'node:module'
import {TablesDB,Account,Client} from 'node-appwrite'
import sharp from 'sharp'
import {mockTransactions} from './mock-transactions.mjs'
import {proofId,ownerEmail} from '../server/staff.mjs'
const require=createRequire(import.meta.url)
const {DecodeHintType,QRCodeReader,RGBLuminanceSource,HybridBinarizer,BinaryBitmap}=require('@zxing/library')
const axios=require('axios')
const origin='https://gyanith.invalid'
for(const key of Object.keys(process.env))if(/RAZOR|APPWRITE|LIVE|GYANITH|CASH_DESK/.test(key))delete process.env[key]
Object.assign(process.env,{APPWRITE_FUNCTION_API_ENDPOINT:origin+'/v1',APPWRITE_FUNCTION_PROJECT_ID:'mock',PUBLIC_ORIGIN:origin,ADMIN_USER_IDS:'admin',ALLOW_LIVE:'yes',ENABLE_GATEWAY:'yes',RAZORPAY_LIVE_KEY_ID:'rzp_live_fixture',RAZORPAY_LIVE_KEY_SECRET:'dummy',RAZORPAY_LIVE_WEBHOOK_SECRET:'fixture',UPI_ORDER_BUDGET_PAISE:'500000'})
Date.now=()=>Date.parse('2027-01-01T00:00:00Z')

const db={events:new Map(),registrations:new Map(),participants:new Map(),activity:new Map()}
const rows=TablesDB.prototype
Client.prototype.call=()=>{throw Error('Network prohibited')}
rows.getRow=async({tableId,rowId})=>db[tableId].get(rowId)
rows.listRows=async({tableId,queries})=>({rows:[...db[tableId].values()].filter(r=>queries.every(q=>{const f=JSON.parse(q);return f.method!=='equal'||f.values.includes(r[f.attribute])}))})
rows.createRow=async({tableId,rowId,data})=>{if(db[tableId].has(rowId))throw {code:409};db[tableId].set(rowId,{$id:rowId,...data})}
rows.updateRow=async({tableId,rowId,data})=>Object.assign(db[tableId].get(rowId),data)
rows.deleteRow=async({tableId,rowId})=>db[tableId].delete(rowId)
mockTransactions(TablesDB,db)
Account.prototype.get=async function(){const id=this.client.config.session;return {$id:id==='stub'?'admin':id,email:id==='stub'?ownerEmail:id+'@example.org',emailVerification:true}}
const proof=proofId('admin','stub',ownerEmail,'owner')
db.activity.set(proof,{$id:proof,kind:'staff_login',actor:'admin',subject:'password + email',at:new Date(Date.now()).toISOString()})
db.activity.set('gateway_mode',{$id:'gateway_mode',subject:'live',kind:'gateway'})
let posts=0
const payment={id:'pay_mock',order_id:'order_mock',amount:90000,currency:'INR',status:'captured',method:'upi',international:false,captured:true,amount_refunded:0}
axios.defaults.adapter=async config=>{
 if(config.url.endsWith('/orders')){posts++;return {data:{...JSON.parse(config.data),id:payment.order_id}}}
 if(config.url.endsWith('/payments/pay_mock'))return {data:payment}
 if(config.url.endsWith('/orders/'+payment.order_id+'/payments'))return {data:{items:[]}}
 throw Error('Unexpected mock request')
}
const main=(await import('../server/main.mjs')).default
const sign=(key,data)=>createHmac('sha256',key).update(data).digest('hex')
async function call(path,body={},who='captain',status=200){
 const bodyText=JSON.stringify(body)
 const response=await main({req:{path,method:'POST',bodyText,headers:{origin,'content-type':'application/json','x-appwrite-key':'dummy',cookie:who==='gate'?'__Host-gyanith=stub':'__Host-participant='+who,'x-razorpay-signature':sign('fixture',bodyText)}},res:{json:(data,status)=>({data,status})},error:console.error})
 assert.equal(response.status,status,path+' '+JSON.stringify(response.data).slice(0,125))
 return response.data
}
function event(id,category,fee,extra={}){
 db.events.set(id,{$id:id,title:id,category,fee,state:'open',venue:'Hall',schedule:'',details:'Fixture\n@gy:'+JSON.stringify(extra)})
}
event('team',0,40000,{format:'Team',limit:2})
event('work',1,25000,{limit:2})
event('game',2,0)
event('lecture',1,0)
event('festival_pass_1',14,0,{includes:['game','lecture'],revision:'v1'})
const fields={name:'Sample Student',phone:'0000000000',gender:'Prefer not to say',dob:'2005-04-01',college:'Example College',state:'Kerala',district:'Kozhikode',terms:true}
const save=async(who,more={})=>(await call('/save-participant',{...fields,...more},who)).profile.uid
const uid=await save('friend')
await call('/find-participant',{uid},'captain',403)
const me=await save('captain')
assert.notEqual(me,uid)
await call('/find-participant',{uid},'captain',404)
assert.equal(await save('friend',{discoverable:true}),uid)
assert.deepEqual(Object.keys(await call('/find-participant',{uid})).sort(),['name','uid'])
const items=[{event:'team',members:[uid],fee:40000},{event:'work',members:[uid],fee:25000}]
const cart={items,total:90000,checkout:'live'}
await call('/checkout',{...cart,total:65000},'captain',400)
await call('/checkout',{...cart,items:[{...items[0],members:[uid,uid]}]},'captain',400)
const order=await call('/checkout',cart)
assert.equal(order.amount,90000)
assert.equal(posts,1)
await call('/checkout',cart,'captain',409)
assert.equal(posts,1)
assert.equal((await call('/resume-order',{id:order.id})).order_id,'order_mock')
await call('/resume-order',{id:order.id},'friend',409)
assert.equal(posts,1)
const mine=async who=>(await call('/me',{},who)).rows
for(const who of ['captain','friend'])for(const row of await mine(who))assert.equal(row.qr,null)
const verify={id:order.id,razorpay_payment_id:payment.id,razorpay_order_id:payment.order_id,razorpay_signature:sign('dummy','order_mock|pay_mock')}
await call('/verify',{...verify,razorpay_signature:'invalid'},'captain',400)
await Promise.all([call('/verify',verify),call('/webhook',{event:'payment.captured',payload:{payment:{entity:payment}}})])
assert.equal([...db.activity.values()].filter(x=>x.kind==='capture_pay').length,1)
const decode=async row=>{
 const {data,info}=await sharp(Buffer.from(row.qr.split(',')[1],'base64')).greyscale().raw().toBuffer({resolveWithObject:true})
 const bitmap=new BinaryBitmap(new HybridBinarizer(new RGBLuminanceSource(new Uint8ClampedArray(data),info.width,info.height)))
 // The source here is an unrotated PNG, without a camera frame.
 const id=new QRCodeReader().decode(bitmap,new Map([[DecodeHintType.PURE_BARCODE,true]])).getText()
 assert.equal(id,row.id)
 return id
}
const codes=new Set()
for(const who of ['captain','friend']){
 const entries=await mine(who)
 assert.equal(entries.length,2)
 assert.equal(entries.find(x=>x.event==='team').members,2)
 for(const row of entries){
  const id=await decode(row);codes.add(id)
  assert.equal((await call('/lookup',{id},'gate')).valid,true)
  await call('/admit',{id,event:'wrong'},'gate',403)
  await call('/admit',{id,event:row.event},'gate')
  await call('/admit',{id},'gate',409)
 }
}
assert.equal(codes.size,4)
await call('/lookup',{id:me},'gate',400)
await call('/checkout',{items:[{event:'festival_pass_1',fee:0,revision:'v1'}],total:0})
const pass=(await mine('captain')).find(x=>x.category===14)
const id=await decode(pass)
for(const event of ['game','lecture']){
 await call('/admit',{id,event},'gate')
 await call('/admit',{id,event},'gate',409)
}
await call('/checkout',{items:[{event:'game',fee:0}],total:0},'captain',409)
await call('/checkout',{items:[{event:'game',fee:0}],total:0},'friend')
const game=await decode((await mine('friend')).find(x=>x.category===2))
await call('/admit',{id:game},'gate')
await call('/webhook',{event:'refund.processed',payload:{refund:{entity:{id:'rfnd_mock',payment_id:'pay_mock',amount:90000,currency:'INR'}}}})
for(const id of codes)assert.equal((await call('/lookup',{id},'gate')).valid,false)
console.log('Profile privacy, group pricing, replay, QR decoding, entry checks, pass coverage and refund checks passed')

// Exercise the real checkout code with an isolated, signed gateway fixture.
const eventsBefore=structuredClone(db.events)
const listing=async()=>main({req:{path:'/api/events',method:'GET',headers:{'x-appwrite-key':'dummy'}},res:{json:body=>body},error:console.error})
const toggle=enabled=>call('/display-mode',{enabled},'gate')
assert.equal((await listing()).display,false)
await toggle(true)
const demo=await listing()
assert.equal(demo.events.length,15)
assert.equal(demo.content.filter(e=>e.category===14).length,3)
assert.ok([...demo.events,...demo.content.filter(e=>e.category===14)].every(e=>e.fee===100&&e.state==='open'))
const sample=demo.content.find(e=>e.category===14)
const demoCart={items:[{event:sample.id,fee:100,revision:sample.revision}],total:100,checkout:'live'}
await call('/checkout',{...demoCart,total:1},'captain',400)
await call('/checkout',{...demoCart,items:[{...demoCart.items[0],fee:1}]},'captain',409)
Object.assign(payment,{id:'pay_demo',order_id:'order_sample',amount:100})
const paidDemo=await call('/checkout',demoCart)
assert.equal(paidDemo.amount,100)
const report=async()=> (await call('/dashboard',{},'gate')).rows.find(r=>r.id===paidDemo.id)
const attempt={event:'payment.failed',payload:{payment:{entity:{...payment,id:'pay_failed',status:'failed',error_code:'BAD_REQUEST_ERROR'}}}}
await call('/webhook',attempt);await call('/webhook',attempt)
assert.equal((await report()).status,'failed')
assert.equal((await report()).net,0)
assert.equal((await report()).failures.length,1)
await toggle(false)
assert.equal((await listing()).display,false)
assert.deepEqual(db.events,eventsBefore)
assert.ok((await listing()).events.some(e=>e.id==='work'&&e.fee===25000))
assert.ok(!(await listing()).events.some(e=>e.display))
event('normal_after_demo',1,0)
await call('/checkout',{items:[{event:'normal_after_demo',fee:0}],total:0},'friend')
await call('/checkout',demoCart,'friend',409)
await call('/resume-order',{id:paidDemo.id},'captain',409)
await call('/webhook',{event:'payment.captured',payload:{payment:{entity:payment}}})
await call('/webhook',attempt)
assert.equal((await report()).status,'paid')
assert.equal((await report()).net,100)
const retained=(await mine('captain')).find(r=>r.event===sample.id)
assert.ok(retained.qr)
assert.equal(retained.access.length,sample.includes.length)
const refundEvent=(event,id,amount)=>call('/webhook',{event,payload:{refund:{entity:{id,payment_id:payment.id,amount,currency:'INR'}}}})
await refundEvent('refund.created','rfnd_1',40)
assert.equal((await report()).refundState,'Refund pending')
await refundEvent('refund.failed','rfnd_1',40)
assert.equal((await report()).refundState,'Refund failed')
assert.equal((await report()).net,100)
await refundEvent('refund.processed','rfnd_1',40)
await refundEvent('refund.processed','rfnd_1',40)
assert.equal((await report()).refundState,'Partial refund')
assert.equal((await report()).net,60)
await refundEvent('refund.processed','rfnd_2',60)
assert.equal((await report()).refunded,100)
assert.equal((await report()).net,0)
assert.equal((await report()).status,'refunded')
console.log('₹1 display, disabled checkout, late capture, failure replay and net refund totals passed')
