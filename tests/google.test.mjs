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
const reply=(body,status,headers)=>({body,status,cookie:headers?.['set-cookie']?.split(';')[0]})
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

import {OAuth2Client} from 'google-auth-library'
TablesDB.prototype.deleteRow=async({tableId,rowId})=>rows[tableId].delete(rowId)
const verified=new Map()
OAuth2Client.prototype.verifyIdToken=async({idToken,audience})=>{
 assert.ok(audience.endsWith('.apps.googleusercontent.com'))
 const data=verified.get(idToken)
 if(!data)throw Error('not verified')
 return {getPayload:()=>data}
}
const now=Math.floor(Date.now()/1000)
const start=performance.now()
const people=await Promise.all(Array.from({length:500},async(_,i)=>{
 const email='attendee'+i+'@gmail.com'
 const challenge=await call('/google-start',{})
 const claim={nonce:challenge.body.nonce,sub:String(i+1),iat:now,exp:now+3600,email,email_verified:true}
 const credential='test'+i
 verified.set(credential,claim)
 const login=await call('/google-login',{credential},challenge.cookie)
 assert.equal(login.status,200)
 const cookie=login.cookie
 const identity=await call('/identity',{},cookie)
 assert.equal(identity.body.email,email)
 const result=await call('/register',{...booking,email,name:'Guest '+i,phone:'9000000000'},cookie)
 assert.equal(result.status,200)
 return {cookie,challenge,credential}
}))
assert.equal(rows.registrations.size,500)
console.log('500 mock Google sign-ins, identity checks and unique free registrations',Math.round(performance.now()-start),'ms')
const first=people[0]
assert.equal((await call('/google-login',{credential:first.credential},first.challenge.cookie)).status,409)
const me=await call('/me',{},first.cookie)
assert.equal(me.body.rows.length,1)
assert.match(me.body.rows[0].qr,/^data:image/)
assert.equal((await call('/signout',{},first.cookie)).status,200)
assert.equal((await call('/identity',{},first.cookie)).status,401)
const next=await call('/google-start',{})
assert.equal((await call('/google-login',{credential:'invalid'},next.cookie)).status,401)
assert.equal((await call('/google-login',{credential:first.credential},next.cookie)).status,401)
console.log('QR retrieval, sign-out and sign-in validation passed')

