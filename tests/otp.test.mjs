import {staffFixture} from './staff-fixture.mjs'
import {ownerEmail} from '../server/staff.mjs'
import assert from 'node:assert/strict'
import {TablesDB,Account} from 'node-appwrite'
Object.assign(process.env,{ENABLE_GATEWAY:'yes',ALLOW_LIVE:'yes',UPI_ORDER_BUDGET_PAISE:'2000',RAZORPAY_TEST_KEY_ID:'rzp_test_stub',RAZORPAY_TEST_KEY_SECRET:'stub',RAZORPAY_LIVE_KEY_ID:'rzp_live_stub',RAZORPAY_LIVE_KEY_SECRET:'stub',RAZORPAY_WEBHOOK_SECRET:'stub'})
const {default:main}=await import('../server/main.mjs')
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
assert.equal((await call('/api/events')).body.mode,'off')
assert.deepEqual((await call('/dashboard',{},cookie)).body.configured.sort(),['live','test'])
assert.equal((await call('/gateway',{mode:'live'})).status,401)
const booking={event,name:'Test',email:'test@example.org',college:'Demo',phone:'0000000000',fee:0}
assert.equal((await call('/register',booking,member)).status,200)
assert.equal((await call('/register',booking,member)).status,409)
assert.equal((await call('/dashboard',{},cookie)).status,200)
assert.equal(rows.registrations.size,1)

assert.equal((await call('/register',booking)).status,401)
assert.equal((await call('/register',{...booking,email:'fake@example.com'},member)).status,400)
assert.equal((await call('/code',{email:booking.email})).status,410)

assert.equal((await call('/email-code',{email:booking.email})).status,200)
assert.equal((await call('/email-code',{email:booking.email})).status,429)
assert.equal((await call('/confirm',{code:'123456'},'__Host-otp=otp')).status,200)
assert.deepEqual((await call('/identity',{},member)).body.registered,[event])
assert.equal((await call('/gateway',{mode:'off'},cookie)).status,200)
assert.equal((await call('/api/events')).body.mode,'off')
for(const mode of ['test','live']){
 assert.equal((await call('/gateway',{mode},cookie)).status,200)
 assert.equal((await call('/api/events')).body.mode,mode)
}

assert.equal([...rows.activity.values()].filter(r=>r.kind==='gateway_changed').length,3)
for(const [id,title] of [['6b20f527001d9cce23b1','hh'],['6b296e0500280f013d4d','TEST EVENT']]){
 rows.events.set(id,{...rows.events.get(event),$id:id,title,fee:100})
 const listing=(await call('/api/events')).body.events.find(e=>e.id===id)
 assert.equal(listing.state,'closed')
 assert.equal(listing.retired,true)
 assert.equal((await call('/register',{...booking,event:id,fee:100},member)).status,409)
}
assert.equal((await call('/save-pass',{state:'open',fee:1,slot:'1'},cookie)).status,400)
assert.equal((await call('/save',{category:0,state:'open',fee:1},cookie)).status,400)
const before=JSON.stringify([...rows.registrations.values()])
await call('/dashboard',{},cookie)
assert.equal(before,JSON.stringify([...rows.registrations.values()]))
console.log('Closed test listings, invalid prices, audit history and existing registrations verified')

const previousList=TablesDB.prototype.listRows
TablesDB.prototype.listRows=async function(args){
 if(args.tableId!=='registrations')return previousList(args)
 const records=Array.from({length:143},(_,i)=>({$id:'mock'+i,status:'free'}))
 const qs=args.queries.map(q=>JSON.parse(q))
 const cursor=qs.find(q=>q.method==='cursorAfter')?.values[0]
 const offset=cursor?records.findIndex(r=>r.$id===cursor)+1:0
 return {rows:records.slice(offset,offset+100)}
}
const firstPage=await call('/dashboard',{paged:true},cookie)
assert.equal(firstPage.body.rows.length,100)
const secondPage=await call('/dashboard',{paged:true,after:firstPage.body.next},cookie)
assert.equal(secondPage.body.rows.length,43)
assert.equal(secondPage.body.next,null)
assert.equal((await call('/dashboard',{paged:true,after:firstPage.body.next})).status,401)
TablesDB.prototype.listRows=previousList


assert.equal((await call('/register',[],member)).status,400)
assert.equal((await call('/register',{...booking,name:'Bad\0name'},member)).status,400)
let tries=0
Account.prototype.createSession=async()=>{tries++;throw Error('invalid')}
for(let i=0;i<5;i++)assert.equal((await call('/confirm',{code:'111111'},'__Host-otp=failed')).status,401)
assert.equal((await call('/confirm',{code:'111111'},'__Host-otp=failed')).status,429)
assert.equal(tries,5)

const badRequest=await main({req:{method:'POST',path:'/register',headers:{origin:process.env.PUBLIC_ORIGIN,'content-type':'application/json','x-appwrite-key':'stub'},bodyText:'{'},res:{json:reply},error:console.error})
assert.equal(badRequest.status,400)
