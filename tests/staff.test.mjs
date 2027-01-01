import test from 'node:test'
import assert from 'node:assert/strict'
import {Account, TablesDB} from 'node-appwrite'
import {proofId, grantId, ownerEmail} from '../server/staff.mjs'

Object.assign(process.env, {
  APPWRITE_FUNCTION_API_ENDPOINT:'https://example.invalid/v1', APPWRITE_FUNCTION_PROJECT_ID:'test',
  PUBLIC_ORIGIN:'https://festival.invalid', ADMIN_USER_IDS:'admin', FINANCE_USER_IDS:'finance',
  REGISTRATION_USER_IDS:'desk', GATE_USER_IDS:'scanner', CASH_DESK:'yes'
})
const {default:main}=await import('../server/main.mjs')
const tables={activity:new Map(),registrations:new Map(),events:new Map()}
let id='admin', passwordChecks=0, codes=0
const secret='mock-session'
const cookie='__Host-gyanith='+secret
const ref='a'.repeat(32)
const account=()=>({$id:id,email:id==='admin'?ownerEmail:id+'@example.org',emailVerification:true})
function grant(roles){
 const email=account().email,key=grantId(email)
 tables.activity.set(key,{$id:key,kind:'staff_grant',actor:'admin',subject:JSON.stringify({email,roles,version:'fixture'})})
}
Account.prototype.get=async()=>account()
Account.prototype.createEmailPasswordSession=async({password})=>{
  passwordChecks++
  if(password!=='valid')throw new Error()
  return {userId:id,secret}
}
Account.prototype.createMFAChallenge=async({factor})=>{
  assert.equal(factor,'email')
  return {$id:'challenge'}
}
Account.prototype.updateMFAChallenge=async({otp,challengeId})=>{
  codes++
  assert.equal(challengeId,'challenge')
  if(otp!=='123456')throw new Error()
  return {userId:id}
}
Account.prototype.deleteSession=async()=>{}
TablesDB.prototype.createRow=async({tableId,rowId,data})=>{
  const table=tables[tableId]
  if(table.has(rowId))throw {code:409}
  table.set(rowId,{$id:rowId,...data})
}
TablesDB.prototype.getRow=async({tableId,rowId})=>tables[tableId].get(rowId)
TablesDB.prototype.updateRow=async({tableId,rowId,data})=>Object.assign(tables[tableId].get(rowId),data)
TablesDB.prototype.listRows=async({tableId,queries})=>({
  rows:[...tables[tableId].values()].filter(row=>queries.every(q=>{
    const f=JSON.parse(q)
    return f.method!=='equal'||f.values.includes(row[f.attribute])
  }))
})
const call=(path,data={},auth=cookie)=>main({
  req:{path,method:'POST',headers:{cookie:auth,origin:process.env.PUBLIC_ORIGIN,
    'content-type':'application/json','x-appwrite-key':'stub'},bodyText:JSON.stringify(data)},
  res:{json:(body,status,headers)=>({body,status,headers})},error:console.error
})
const login=()=>call('/login',{email:account().email,password:'valid'},'')
const confirm=()=>call('/staff-mfa',{code:'123456'})
test.beforeEach(()=>{
  id='admin';passwordChecks=codes=0
  for(const table of Object.values(tables))table.clear()
})
test('password is insufficient, MFA is bound to one account and expires server-side',async()=>{
  assert.equal((await call('/dashboard')).status,401)
  const pending=await login()
  assert.equal(pending.body.mfa,true)
  assert.match(pending.headers['set-cookie'],/HttpOnly; Secure; SameSite=Strict; Path=\/; Max-Age=600/)
  assert.equal((await call('/dashboard')).status,401)
  assert.equal((await call('/staff-mfa',{code:'000000'})).status,401)
  assert.equal((await confirm()).status,200)
  assert.equal((await confirm()).status,401)
  assert.equal(codes,2)
  const result=await call('/dashboard')
  assert.equal(result.status,200)
  assert.ok(result.body.logs.some(x=>x.kind==='mfa_failed'&&x.severity==='warning'))
  assert.ok(!JSON.stringify(result.body.logs).includes('challenge'))
  assert.equal((await call('/dashboard',{},cookie+'2')).status,401)
  id='finance'
  assert.equal((await call('/dashboard')).status,401)
  id='admin'
  tables.activity.get(proofId(id,secret,ownerEmail,'owner')).at='2020-01-01T00:00:00Z'
  assert.equal((await call('/dashboard')).status,401)
})
test('limits failed password attempts without saving credentials or raw email',async()=>{
  const attempt=()=>call('/login',{email:'admin@example.org',password:'not-valid'})
  for(let i=0;i<8;i++)assert.equal((await attempt()).status,401)
  assert.equal((await attempt()).status,429)
  assert.equal(passwordChecks,8)
  const report=JSON.stringify([...tables.activity.values()])
  assert.match(report,/login_limit/)
  assert.doesNotMatch(report,/admin@example|not-valid|mock-session/)
})
test('blocks repeated MFA guesses and stale challenges',async()=>{
  await login()
  for(let i=0;i<5;i++)assert.equal((await call('/staff-mfa',{code:'000000'})).status,401)
  assert.equal((await confirm()).status,429)
  assert.equal(codes,5)
  const pending=[...tables.activity.values()].find(x=>x.kind==='staff_pending')
  pending.at='2020-01-01T00:00:00Z'
  assert.equal((await confirm()).status,401)
})
test('finance and registration have separate read and write permissions',async()=>{
  tables.registrations.set(ref,{$id:ref,title:'Event',name:'Guest',status:'pending',fee:1500,mode:'cash',
    email:'guest@example.org',phone:'private',passcode:'private',orderid:'order_example'})
  id='finance'
  grant(['finance'])
  await login()
  assert.equal((await confirm()).status,200)
  const finance=(await call('/dashboard')).body
  assert.equal(finance.deskRows[0].fee,1500)
  assert.doesNotMatch(JSON.stringify(finance),/private|guest@example/)
  assert.equal((await call('/admit',{id:ref})).status,403)
  assert.equal((await call('/collect',{id:ref,fee:1500})).status,200)
  assert.equal((await call('/collect',{id:ref,fee:1500})).status,403)
  tables.activity.clear()
  id='desk'
  grant(['registration'])
  await login()
  await confirm()
  const desk=(await call('/dashboard')).body
  assert.equal(desk.deskRows[0].confirmed,true)
  assert.doesNotMatch(JSON.stringify(desk),/order_example|private|guest@example|fee/)
  for(const path of ['/collect','/gateway','/save','/delete','/save-pass'])
    assert.equal((await call(path,{})).status,403)
  grant([])
  assert.equal((await call('/dashboard')).status,401)
  process.env.FINANCE_USER_IDS='finance'
})

test('only the verified owner can grant, switch or revoke desks and review the audit trail',async()=>{
 await login();await confirm()
 const email='pat@example.org'
 const set=roles=>call('/staff-access',{email,roles})
 assert.equal((await set(['admin'])).status,400)
 assert.equal((await call('/staff-access',{email:ownerEmail,roles:['finance']})).status,400)
 assert.equal((await set(['boarding','accommodation'])).status,200)
 assert.deepEqual((await call('/dashboard')).body.grants,[{email,roles:['boarding','accommodation']}])
 id='pat'
 const patCookie=cookie+'pat'
 const previous=Account.prototype.createEmailPasswordSession
 Account.prototype.createEmailPasswordSession=async()=>({userId:'pat',secret:secret+'pat'})
 try{
  await login()
  assert.equal((await call('/staff-mfa',{code:'123456'},patCookie)).status,200)
 }finally{Account.prototype.createEmailPasswordSession=previous}
 const pat=(path,body={})=>call(path,body,patCookie)
 assert.equal((await pat('/dashboard')).body.role,'boarding')
 const passcode='b'.repeat(32)
 tables.registrations.set(ref,{$id:ref,passcode,name:'Guest',title:'Demo',status:'free',event:'robot'})
 assert.equal((await pat('/lookup',{id:passcode})).body.valid,true)
 for(const path of ['/admit','/staff-access','/display-mode','/history','/export-log','/collect','/gateway']){
  assert.equal((await pat(path,{id:passcode})).status,403)
 }
 assert.equal((await pat('/dashboard',{desk:'admin'})).status,403)
 const notice={desk:'accommodation',category:12,fee:0,state:'closed',title:'Stay',venue:'',schedule:'',details:'At the desk'}
 assert.equal((await pat('/save',notice)).status,200)
 assert.equal((await pat('/save',{...notice,category:7})).status,403)
 assert.equal((await pat('/dashboard',{desk:'accommodation'})).body.events.length,1)
 id='admin'
 const history=(await call('/history')).body.logs
 assert.ok(history.some(x=>x.kind==='access_change'&&x.subject.includes(email)))
 assert.ok(history.some(x=>x.kind==='staff_action'&&x.actor==='pat'&&x.subject.includes(ref)))
 assert.ok(history.some(x=>x.kind==='staff_error'&&x.subject.includes('403')))
 assert.doesNotMatch(JSON.stringify(history),new RegExp(passcode+'|mock-session|challenge'))
 await set([])
 id='pat'
 assert.equal((await pat('/dashboard')).status,401)
 id='admin';await set(['finance']);id='pat'
 assert.equal((await pat('/dashboard')).status,401)
})
test('old environment grants and unverified accounts cannot act as owner',async()=>{
 id='scanner'
 assert.equal((await login()).status,401)
 id='admin'
 const before=Account.prototype.get
 Account.prototype.get=async()=>({...account(),emailVerification:false})
 try{
  assert.equal((await login()).body.verify,true)
  assert.equal((await call('/dashboard')).status,401)
 }finally{Account.prototype.get=before}
})

test('all desk grants and changes fit the deployed activity column',async()=>{
 await login();await confirm()
 const email='a'.repeat(60)+'@'+'b'.repeat(60)+'.example.org'
 const roles=['finance','registration','boarding','gate','team','accommodation','programme','sponsors','support','map']
 for(const list of [roles,[...roles].reverse()]){
  assert.equal((await call('/staff-access',{email,roles:list})).status,200)
  assert.deepEqual((await call('/dashboard')).body.grants,[{email,roles:list}])
 }
 for(const row of tables.activity.values())assert.ok(row.subject.length<=255,row.kind)
 const history=(await call('/history')).body.logs
 const change=history.filter(x=>x.kind==='access_change').map(x=>JSON.parse(x.subject)).find(x=>x.before.length)
 assert.deepEqual(change.before,roles)
 assert.deepEqual(change.after,[...roles].reverse())
})
