import {randomBytes} from 'node:crypto'

// The primary key follows the verified account. Only the random public ID
// is shared with other participants. The database enforces its uniqueness.
export function participants({email,meKey,table,maybe,find,create,put,check,text,b,record,stamp,digest}){
 const profiles=table('participants')
 const read=row=>row?{...JSON.parse(row.details),uid:row.uid}:null
 const mine=async()=>read(await maybe(profiles,meKey))
 async function save(){
  const name=text('name',120),phone=text('phone',16),college=text('college',180).replace(/\s+/g,' ')
  const state=text('state',80),district=text('district',80),dob=text('dob',10),gender=text('gender',30)
  check(name.length>=2&&college.length>=2&&/^\+?[0-9]{10,15}$/.test(phone),'Check your name, institution and phone number.')
  check(/^\d{4}-\d{2}-\d{2}$/.test(dob)&&Date.parse(dob)>=Date.UTC(1900,0,1)&&Date.parse(dob)<Date.now()&&new Date(dob).toISOString().startsWith(dob),'Enter a valid date of birth.')
  check(['Male','Female','Non-binary','Prefer not to say'].includes(gender),'Select a gender option.')
  const host=/@nitpy\.ac\.in$/i.test(email)
  const nit=/^(?:nitpy|nitpuducherry|nitpondicherry|nationalinstituteoftechnology(?:puducherry|pondicherry))(?:karaikal)?$/.test(college.toLowerCase().replace(/[^a-z]/g,''))
  check(host?college==='NIT Puducherry':!nit,'Use your @nitpy.ac.in address for NIT Puducherry.')
  const old=await mine()
  check(old||b.terms===true,'Review the terms and privacy notice.')
  const details=JSON.stringify({email,name,phone,college,state,district,dob,gender,school:b.school===true,discoverable:b.discoverable===true,accepted:old?.accepted||stamp()})
  if(old){await put(profiles,meKey,{details});return mine()}
  for(let attempt=0;attempt<4;attempt++){
   const uid='GYN27'+randomBytes(5).toString('hex').toUpperCase()
   try{await create(profiles,meKey,{uid,details});return {uid,...JSON.parse(details)}}
   catch(err){if(err.code!==409)throw err;const concurrent=await mine();if(concurrent)return concurrent}
  }
  check(false,'Could not assign an ID. Try again.',503)
 }
 async function resolve(uid){
  check(typeof uid==='string'&&/^GYN27[A-F0-9]{10}$/.test(uid),'Check the Gyanith ID.')
  const p=read(await find(profiles,'uid',uid))
  check(p?.discoverable&&p.uid===uid&&p.email!==email,'ID unavailable. Ask your teammate to allow team bookings in their profile.',404)
  return p
 }
 async function lookup(){
  check(await mine(),'Complete your profile first.',403)
  const uid=text('uid',24).toUpperCase()
  const minute=Math.floor(Date.now()/60000)
  // Bound directory access without exposing email, date of birth or phone.
  let allowed=false
  for(let i=0;i<15;i++){
   try{await record('id_lookup',meKey,String(minute),'lu_'+digest(meKey+':'+minute+':'+i));allowed=true;break}
   catch(err){if(err.code!==409)throw err}
  }
  check(allowed,'Too many lookups. Try again in a minute.',429)
  const {name,uid:publicId}=await resolve(uid)
  return {name,uid:publicId}
 }
 return {mine,save,resolve,lookup}
}
