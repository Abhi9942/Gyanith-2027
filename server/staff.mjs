import { Account } from 'node-appwrite'
import { createHash } from 'node:crypto'

const digest = value => createHash('sha256').update(value).digest('hex').slice(0,32)
const env = process.env
const member = (list,id) => (list || '').split(',').some(item => item.trim() === id)
const windowMs = 10 * 60_000
const sessionMs = 8 * 60 * 60_000
const cookie = '__Host-gyanith='
const flags = '; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age='
const recent = (at,ttl) => Date.parse(at) <= Date.now() && Date.parse(at) > Date.now()-ttl
export const proofId = (id,token) => 'ok_' + digest(JSON.stringify([id,token]))

export function staffRole(id) {
  if (!id) return null
  if (member(env.ADMIN_USER_IDS,id) || member(env.ORGANISER_USER_IDS,id)) return {role:'admin'}
  let scope = []
  try {
    const categories = JSON.parse(env.COMMITTEE_SCOPES || '{}')[id]
    if (Array.isArray(categories)) scope = categories.filter(n => Number.isInteger(n) && n>=0 && n<=13 && ![4,5,10].includes(n))
  } catch { /* Invalid configuration does not grant committee access. */ }
  const roles = [
    scope.length && {role:'committee',scope},
    member(env.FINANCE_USER_IDS,id) && {role:'finance'},
    member(env.REGISTRATION_USER_IDS,id) && {role:'registration'},
    member(env.GATE_USER_IDS,id) && {role:'gate'}
  ].filter(Boolean)
  return roles.length === 1 ? roles[0] : null
}

const routes = {
  finance: ['/dashboard','/collect'],
  registration: ['/dashboard','/lookup','/admit'],
  gate: ['/dashboard','/lookup','/admit'],
  committee: ['/dashboard','/save']
}
export const permits = (role,path) => role === 'admin' || routes[role]?.includes(path)
export const securityKinds = ['login_failed','login_limit','mfa_failed','mfa_limit','mfa_sent',
  'mfa_error','staff_login','staff_logout','staff_denied','access_denied','desk_view']
export function severity(kind) {
  if (['login_limit','mfa_limit','mfa_error'].includes(kind)) return 'critical'
  if (['login_failed','mfa_failed','staff_denied','access_denied','order_review'].includes(kind)) return 'warning'
  if (['cash','gateway_request','gateway_changed','delete','refund_request'].includes(kind)) return 'notice'
  return 'info'
}

export function deskRow(r,role) {
  const {name,title,status,created} = r
  if (role==='registration') return {name,title,created,college:r.college,confirmed:
    status==='free' || (status==='paid' && ['cash','live'].includes(r.mode))}
  if (role==='finance') return {name,title,created,status,fee:r.fee,mode:r.mode,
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
    if (!staffRole(id)) {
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
    const grant = proofId(id,secret)
    check(staffRole(id) && !await read(grant),'Sign in again.',401)
    await claim('mfa',id,grant,5)
    try {
      if (typeof body.code!=='string' || !/^\d{6,12}$/.test(body.code)) throw new Error('Invalid code')
      const result = await account.updateMFAChallenge({challengeId:pending.subject,otp:body.code})
      if (result.userId!==id) throw new Error('Identity mismatch')
    } catch {
      await record('mfa_failed',id,'email')
      check(false,'Incorrect or expired code. Try again or restart sign-in.',401)
    }
    const user = await account.get()
    check(user.$id===id && user.emailVerification && staffRole(id),'Sign in again.',401)
    await record('staff_login',id,'password + email',grant)
    setCookie(secret,sessionMs/1000)
    return {response:send({ok:true})}
  }

  const user = await account.get().catch(()=>null)
  check(user?.emailVerification,'Sign in',401)
  const proof = await read(proofId(user.$id,secret))
  check(proof?.kind==='staff_login' && proof.actor===user.$id && recent(proof.at,sessionMs),'Sign in again.',401)
  if (path==='/logout') {
    await account.deleteSession({sessionId:'current'})
    setCookie('',0)
    await record('staff_logout',user.$id,'session')
    return {response:send({ok:true})}
  }
  const access = staffRole(user.$id)
  if (!access) {
    await record('staff_denied',user.$id,'revoked')
    check(false,'Sign in',401)
  }
  if (!permits(access.role,path)) {
    await record('access_denied',user.$id,access.role)
    check(false,'Outside your staff permissions.',403)
  }
  return {user,...access}
}
