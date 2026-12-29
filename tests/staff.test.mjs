import test from 'node:test'
import assert from 'node:assert/strict'
import {Account, TablesDB} from 'node-appwrite'
import {proofId, staffRole} from '../server/staff.mjs'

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
const account=()=>({$id:id,emailVerification:true})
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
const login=()=>call('/login',{email:'admin@example.org',password:'valid'},'')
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
  tables.activity.get(proofId(id,secret)).at='2020-01-01T00:00:00Z'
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
  await login()
  await confirm()
  const desk=(await call('/dashboard')).body
  assert.equal(desk.deskRows[0].confirmed,true)
  assert.doesNotMatch(JSON.stringify(desk),/order_example|private|guest@example|fee/)
  for(const path of ['/collect','/gateway','/save','/delete','/save-pass'])
    assert.equal((await call(path,{})).status,403)
  process.env.FINANCE_USER_IDS='finance,desk'
  assert.equal(staffRole('desk'),null)
  assert.equal((await call('/dashboard')).status,401)
  process.env.FINANCE_USER_IDS='finance'
})
