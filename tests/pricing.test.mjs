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

process.env.ORGANISER_USER_IDS='additional-organiser'
actor='additional-organiser'
assert.equal((await call('/dashboard',{},cookie)).status,401)
actor='admin'
assert.equal((await call('/dashboard',{},cookie)).status,200)
actor='additional-organiser'
delete process.env.ORGANISER_USER_IDS
assert.equal((await call('/dashboard',{},cookie)).status,401)
actor='admin'
const offer={category:1,title:'Workshop',details:'Lab',schedule:'',venue:'',fee:25000,earlyFee:15000,earlyUntil:'2099-03-11T16:00',state:'open',department:'ECE'}
assert.equal((await call('/save',{...offer,earlyFee:25000},cookie)).status,400)
assert.equal((await call('/save',offer,cookie)).status,200)
const listing=async()=> (await call('/api/events')).body.events[0]
const current=await listing()
assert.equal(current.fee,15000)
assert.equal(current.regularFee,25000)
assert.equal(current.department,'ECE')
assert.equal(current.earlyUntil,'2099-03-11T16:00+05:30')
process.env.CASH_DESK='yes'
const booking={event:current.id,name:'Test',email:'test@example.org',college:'Demo',phone:'0000000000',fee:15000}
assert.equal((await call('/register',booking,member)).status,200)
assert.equal((await call('/save',{...offer,id:current.id,earlyUntil:'2020-03-11T16:00'},cookie)).status,200)
assert.equal((await listing()).fee,25000)
