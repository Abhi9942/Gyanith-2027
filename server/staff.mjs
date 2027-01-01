import { Account } from 'node-appwrite'
import { createHash, randomBytes } from 'node:crypto'

const digest = value => createHash('sha256').update(value).digest('hex').slice(0,32)
const windowMs = 10 * 60_000
const sessionMs = 8 * 60 * 60_000
const cookie = '__Host-gyanith='
const flags = '; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age='
const recent = (at,ttl) => Date.parse(at) <= Date.now() && Date.parse(at) > Date.now()-ttl
export const ownerEmail='abhicbm10@gmail.com'
const mailbox = user => String(user?.email||'').trim().toLowerCase()
export const grantId = email => 'acl_'+digest(email)
export const proofId = (id,token,email,version) => 'ok_' + digest(JSON.stringify([id,token,email,version]))

// Each desk is a separate capability. A request always chooses just one.
const desks = {
  finance: {paths:['/collect']},
  registration: {paths:[]},
  boarding: {paths:['/lookup']},
  gate: {paths:['/lookup','/admit']},
  team: {scope:[7]},
  accommodation: {scope:[12]},
  programme: {scope:[0,1,2,3]},
  sponsors: {scope:[6]},
  support: {scope:[8,9]},
  map: {scope:[13]}
}
// Stable storage codes keep multi-desk grants within the indexed 255-character column.
const roleNames={f:'finance',r:'registration',b:'boarding',g:'gate',t:'team',
  a:'accommodation',p:'programme',s:'sponsors',h:'support',m:'map'}
const codes=Object.fromEntries(Object.entries(roleNames).map(([k,v])=>[v,k]))
export const encodeGrant=({email,roles,version})=>JSON.stringify({email,version,desks:roles.map(r=>codes[r]).join('')})
export function auditSubject(fields){
  const data={...fields}
  for(const key of ['roles','before','after']){
    if(Array.isArray(data[key])&&data[key].every(r=>Object.hasOwn(codes,r))){
      data[key+'Codes']=data[key].map(r=>codes[r]).join('')
      delete data[key]
    }
  }
  // The actor ID is always recorded separately. Prefer IDs and amounts over long labels.
  for(const key of ['title','email','action']){
    if(JSON.stringify(data).length<=255)break
    delete data[key]
  }
  return JSON.stringify(data)
}
export function expandAudit(subject){
  if(!subject?.startsWith('{'))return subject
  try{
    const data=JSON.parse(subject)
    for(const key of ['roles','before','after']){
      if(typeof data[key+'Codes']==='string'){
        data[key]=Array.from(data[key+'Codes'],c=>roleNames[c])
        delete data[key+'Codes']
      }
    }
    return JSON.stringify(data)
  }catch{return subject}
}
export function staffGrant(row){
  if(row?.kind!=='staff_grant')return null
  try{
    const data=JSON.parse(row.subject)
    if(typeof data.desks==='string')data.roles=Array.from(data.desks,c=>roleNames[c])
    if(!data.email || !data.version || !Array.isArray(data.roles) || !data.roles.length ||
      !data.roles.every(role=>typeof role==='string' && Object.hasOwn(desks,role)))return null
    return data
  }catch{return null}
}
export function changeGrant(email,roles,check){
  check(email.length<=140,'Staff email must be at most 140 characters.')
  check(/^[a-z0-9._%+-]+@[a-z0-9.-]+[.][a-z]{2,}$/i.test(email)&&email!==ownerEmail,'Choose a staff email other than the owner.')
  check(Array.isArray(roles)&&roles.length<=Object.keys(desks).length&&
    roles.every(role=>typeof role==='string'&&Object.hasOwn(desks,role)),'Unknown desk.')
  return {email,roles:[...new Set(roles)],version:randomBytes(12).toString('hex')}
}
async function accessFor(email,read){
  if(!email)return null
  if(email===ownerEmail)return {roles:['admin'],version:'owner'}
  const grant=staffGrant(await read(grantId(email)))
  return grant?.email===email?grant:null
}
export const securityKinds = ['login_failed','login_limit','mfa_failed','mfa_limit','mfa_sent',
  'mfa_error','staff_login','staff_logout','staff_denied','access_denied','desk_view',
  'staff_action','staff_error','access_change','display_changed','staff_request']
export function severity(kind) {
  if (['login_limit','mfa_limit','mfa_error'].includes(kind)) return 'critical'
  if (['login_failed','mfa_failed','staff_denied','access_denied','order_review','staff_error'].includes(kind)) return 'warning'
  if (['access_change','display_changed','cash','gateway_request','gateway_changed','delete','refund_request'].includes(kind)) return 'notice'
  return 'info'
}

export function deskRow(r,role) {
  const {name,title,status,created} = r
  if (role==='registration') return {name,title,created,college:r.college,confirmed:
    status==='free' || (status==='paid' && ['cash','live'].includes(r.mode))}
  if (role==='finance') return {name,title,created,status,fee:r.fee,mode:r.mode,
    college:r.college,event:r.event,reference:r.id,refunded:r.refunded,net:r.net,
    failures:r.failures,refundState:r.refundState,linked:r.linked,review:r.review,
    payment:r.payment,order:r.orderid}
  throw new Error('Unknown desk role')
}

// Only the Appwrite session secret travels in the cookie. Challenge state and
// the proof of a completed second factor live in server-only activity rows.
export async function authenticateStaff({path,body,admin,client,token,record,read,check,headers,send}) {
  const accountFor = secret => new Account(client().setSession(secret))
  const close = account => account.deleteSession({sessionId:'current'}).catch(()=>{})
  const setCookie = (secret,seconds) => {
    headers['set-cookie'] = cookie + encodeURIComponent(secret) + flags + seconds
  }
  // Atomic row IDs also enforce the limits across concurrent SSR workers.
  async function claim(kind,actor,key,max) {
    for (let i=0;i<=max;i++) {
      try {
        await record(i===max ? kind+'_limit' : kind+'_attempt',actor,'staff',
          'try_'+digest(JSON.stringify([kind,key,i])))
        if (i<max) return
      } catch (err) {
        if (err.code!==409) throw err
      }
    }
    check(false,'Too many attempts. Wait ten minutes and sign in again.',429)
  }

  if (path==='/login') {
    const email = typeof body.email==='string' ? body.email.trim().toLowerCase() : ''
    check(email && email.length<=254 && typeof body.password==='string' && body.password && body.password.length<=256,'Enter email and password.')
    const actor = digest(email)
    await claim('login',actor,actor+':'+Math.floor(Date.now()/windowMs),8)
    let session
    try {
      session = await new Account(admin).createEmailPasswordSession({email,password:body.password})
    } catch {
      await record('login_failed',actor,'password')
      check(false,'Sign in failed',401)
    }
    const id = session.userId
    check(id && session.secret,'Could not start a secure session.',503)
    const account = accountFor(session.secret)
    if (!await accessFor(email,read)) {
      await close(account)
      await record('staff_denied',id,'unassigned')
      check(false,'Sign in failed',401)
    }
    try {
      // Appwrite can withhold account.get() until an account-level MFA
      // challenge completes, so check verified email again at completion.
      const user = await account.get().catch(err=>{
        if (err.type!=='user_more_factors_required') throw err
        return null
      })
      if (user && !user.emailVerification) {
        await close(account)
        return {response:send({verify:true})}
      }
      const challenge = await account.createMFAChallenge({factor:'email'})
      if (!challenge.$id) throw new Error('Missing challenge')
      await record('staff_pending',id,challenge.$id,'mf_'+digest(session.secret))
      await record('mfa_sent',id,'email')
      setCookie(session.secret,600)
      return {response:send({mfa:true})}
    } catch {
      await close(account)
      await record('mfa_error',id,'delivery')
      check(false,'Could not send verification code. Start again shortly.',503)
    }
  }

  check(token,'Sign in',401)
  let secret
  try { secret = decodeURIComponent(token) } catch { check(false,'Sign in',401) }
  const account = accountFor(secret)
  if (path==='/staff-mfa') {
    const pending = await read('mf_'+digest(secret))
    check(pending?.kind==='staff_pending' && recent(pending.at,windowMs),'Sign in again for a new code.',401)
    const id = pending.actor
    check(!await read('used'+digest(secret)),'Sign in again.',401)
    await claim('mfa',id,digest(secret),5)
    try {
      if (typeof body.code!=='string' || !/^\d{6,12}$/.test(body.code)) throw new Error('Invalid code')
      const result = await account.updateMFAChallenge({challengeId:pending.subject,otp:body.code})
      if (result.userId!==id) throw new Error('Identity mismatch')
    } catch {
      await record('mfa_failed',id,'email')
      check(false,'Incorrect or expired code. Try again or restart sign-in.',401)
    }
    const user = await account.get()
    const email=mailbox(user)
    const access=await accessFor(email,read)
    check(user.$id===id && user.emailVerification && access,'Sign in again.',401)
    const grant=proofId(id,secret,email,access.version)
    check(!await read(grant),'Sign in again.',401)
    await record('mfa_used',id,'email','used'+digest(secret))
    await record('staff_login',id,email,grant)
    setCookie(secret,sessionMs/1000)
    return {response:send({ok:true})}
  }

  const user = await account.get().catch(()=>null)
  check(user?.emailVerification,'Sign in',401)
  if (path==='/logout') {
    await account.deleteSession({sessionId:'current'})
    setCookie('',0)
    await record('staff_logout',user.$id,'session')
    return {response:send({ok:true})}
  }
  const email=mailbox(user)
  const access=await accessFor(email,read)
  if (!access) {
    await record('staff_denied',user.$id,'revoked')
    check(false,'Sign in',401)
  }
  const proof=await read(proofId(user.$id,secret,email,access.version))
  check(proof?.kind==='staff_login' && proof.actor===user.$id && recent(proof.at,sessionMs),'Sign in again.',401)
  const roles=access.roles
  const role=body.desk??roles[0]
  const desk=typeof role==='string'?desks[role]:null
  if (!roles.includes(role) || !(role==='admin'||path==='/dashboard'||desk?.paths?.includes(path)||(desk?.scope&&path==='/save'))) {
    await record('access_denied',user.$id,auditSubject({email,roles,path:path.slice(0,60).replace(/[^a-z0-9/-]/gi,'')}))
    check(false,'Outside your staff permissions.',403)
  }
  return {user,email,roles,role,scope:desk?.scope}
}
