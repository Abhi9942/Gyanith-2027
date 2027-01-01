import {proofId,grantId,ownerEmail} from '../server/staff.mjs'
export function staffFixture(activity,id,roles=[],secret='stub'){
 const email=id==='admin'?ownerEmail:id+'@example.org'
 const version=id==='admin'?'owner':'fixture'
 if(roles.length){
  const key=grantId(email)
  activity.set(key,{$id:key,kind:'staff_grant',actor:'admin',subject:JSON.stringify({email,roles,version})})
 }
 const key=proofId(id,secret,email,version)
 activity.set(key,{$id:key,kind:'staff_login',actor:id,subject:email,at:new Date(Date.now()).toISOString()})
}
