import {storePhoto,loadPhoto,storedAsset} from './media.mjs'
import {participants} from './participants.mjs'
import {BoundedClient,readWithBackoff} from './network.mjs'
import {ledgerRows,ledgerKinds} from './ledger.mjs'
import {displayItems,displayContent,displayRecord} from './display.mjs'
import {authenticateStaff,deskRow,severity,securityKinds,staffGrant,grantId,changeGrant,encodeGrant,auditSubject,expandAudit} from './staff.mjs'
function replayRun(seed,steps,moves){
 if(!Number.isInteger(seed)||seed<0||seed>=4294967296||!Number.isInteger(steps)||steps<1||steps>108000||!Array.isArray(moves)||moves.length>7000)return -1
 let time=0,dist=0,pos=0,lane=0,bonus=0,score=0,next=13,rows=[],cursor=0
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 function spawn(){
 const safe=Math.floor(random()*3)-1
 const bad=[-1,0,1].filter(k=>k!==safe)
 if(time<12||random()<.42)bad.splice(Math.floor(random()*2),1)
 rows.push({at:next,gem:safe,bad});next+=Math.max(6.5,(6+Math.min(7,time*.14))*.87)
 }
 while(next<30)spawn()
 const dt=1/60
 for(let frame=0;frame<steps;frame++){
 while(cursor<moves.length&&Array.isArray(moves[cursor])&&moves[cursor][0]===frame){
 const d=moves[cursor++][1];if(d!==-1&&d!==1)return -1
 lane=Math.max(-1,Math.min(1,lane+d))
 }
 time+=dt;dist+=dt*(6+Math.min(7,time*.14));pos+=(lane-pos)*(1-Math.exp(-dt*17))
 while(next<dist+30)spawn()
 if(rows[0].at<=dist){
 const row=rows.shift(),actual=Math.round(pos)
 if(row.bad.includes(actual))return frame===steps-1&&cursor===moves.length?score:-1
 if(row.gem===actual)bonus+=50
 }
 score=Math.floor(dist*2)+bonus
 }
 return -1
}
import {OAuth2Client} from 'google-auth-library'
const googleClient=new OAuth2Client()
const googleRequest=googleClient.transporter.request.bind(googleClient.transporter)
googleClient.transporter.request=opts=>readWithBackoff(()=>googleRequest({...opts,timeout:4500,retry:false}))
const audience=process.env.GOOGLE_CLIENT_ID||'1095893416067-f5dndt7rkrp438hljr0gmjmgvrgvg6ud.apps.googleusercontent.com'
import QRCode from 'qrcode'
import {Client,TablesDB,Account,ID,Query} from 'node-appwrite'
import {randomBytes,createHash,createHmac,timingSafeEqual} from 'node:crypto'
import Razorpay from 'razorpay'
const env=process.env
const paymentNotes=({name,title})=>({buyer_name:Array.from(name).slice(0,250).join(''),purchase:Array.from(title).slice(0,250).join('')})
// Configure only after verifying the live merchant restrictions and remaining credits.
const ceiling=Number(env.UPI_ORDER_BUDGET_PAISE)
const liveReady=Number.isSafeInteger(ceiling)&&ceiling>=100&&ceiling<=50000000
const orderWindow=()=>Date.now()<Date.parse('2027-03-21T00:00:00+05:30')
const gateways={}
function configure(name,key,secret,hook){
 if(env.ENABLE_GATEWAY!=='yes'||!key?.startsWith('rzp_'+name+'_')||!secret)return
 if(name==='live'&&(!liveReady||!hook||env.ALLOW_LIVE!=='yes'))return
 const razor=new Razorpay({key_id:key,key_secret:secret})
 Object.assign(razor.api.rq.defaults,{timeout:5000,maxRedirects:0})
 gateways[name]={key,secret,hook,razor}
}
for(const name of ['live','test']){
 configure(name,env.RAZORPAY_KEY_ID,env.RAZORPAY_KEY_SECRET,name==='test'&&env.RAZORPAY_LIVE_KEY_ID?env.RAZORPAY_TEST_WEBHOOK_SECRET:env.RAZORPAY_WEBHOOK_SECRET)
 const prefix='RAZORPAY_'+name.toUpperCase()+'_'
 configure(name,env[prefix+'KEY_ID'],env[prefix+'KEY_SECRET'],env[prefix+'WEBHOOK_SECRET']||(name==='live'?env.RAZORPAY_WEBHOOK_SECRET:undefined))
}
const preferred=Object.keys(gateways)[0]||'off'
const enabled=preferred!=='off'
const check=(ok,msg='Invalid request',code=400)=>{if(!ok)throw {msg,code}}
const equal=(a,b)=>typeof b==='string'&&Buffer.byteLength(a)===Buffer.byteLength(b)&&timingSafeEqual(Buffer.from(a),Buffer.from(b))
const mac=(k,v)=>createHmac('sha256',k).update(v).digest('hex')

async function gateway(operation){
try{return await operation()}catch(err){
check(err?.statusCode!==401,'Razorpay authentication failed.',401)
check(false,'Gateway unavailable. Check payment status before retrying.',500)
}}
const client=()=>new BoundedClient().setEndpoint(env.APPWRITE_FUNCTION_API_ENDPOINT).setProject(env.APPWRITE_FUNCTION_PROJECT_ID)
const catalogueCategories=[0,1,2,3,6,7,8,9,11,12,13,14]
const table=tableId=>({databaseId:'gyanith',tableId})
const events=table('events'),regs=table('registrations')
const clean=row=>({...Object.fromEntries(Object.entries(row).filter(([k])=>!k.startsWith('$'))),id:row.$id})
// Coalesce one burst per process. Appwrite's unique slot ID arbitrates
// between processes. Only the budget is shared, never gateway calls.
let budgetQueue=[],draining=false
async function drainBudget(){
 draining=true
 try{
  while(budgetQueue.length){
   await new Promise(resolve=>setTimeout(resolve,20))
   const batch=budgetQueue.splice(0,200)
   try{await batch[0].commit(batch)}
   catch(error){for(const item of batch)item.reject(error)}
  }
 }finally{draining=false}
}
let catalogueFlight,settingsFlight
export default async function main({req,res,error}){
const headers={'strict-transport-security':'max-age=31536000','permissions-policy':'microphone=(), geolocation=(self), camera=(self)','content-security-policy':"base-uri 'self'; object-src 'none'; frame-ancestors 'none'","content-security-policy-report-only":"default-src 'self'; img-src 'self' https: data: blob:; script-src 'self' https://accounts.google.com https://checkout.razorpay.com; style-src 'self' 'unsafe-inline'; font-src 'self' data:; frame-src https:; connect-src 'self' https://accounts.google.com https://*.razorpay.com",'cache-control':'no-store','x-frame-options':'DENY','x-content-type-options':'nosniff','referrer-policy':'same-origin'}
const send=(v,status=200)=>res.json(v,status,headers)
let display=false
try{
const path=req.path,post=req.method==='POST'
if(post&&path!=='/webhook')check(env.PUBLIC_ORIGIN&&req.headers.origin===env.PUBLIC_ORIGIN&&/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']||''),'Origin rejected',403)
const admin=client().setKey(req.headers['x-appwrite-key'])
const db=new TablesDB(admin)
async function list(t,queries=[]){
let out=[],cursor
do{
let {rows}=await db.listRows({...t,queries:[...queries,Query.limit(100),...(cursor?[Query.cursorAfter(cursor)]:[])]})
out.push(...rows.map(clean))
cursor=rows.length===100?rows.at(-1).$id:null
}while(cursor)
return out}
const find=async(t,k,v)=>(await list(t,[Query.equal(k,[v])]))[0]
const virtual=(t,id)=>t.tableId==='events'&&displayRecord(id,display)
const get=async(t,rowId)=>virtual(t,rowId)||clean(await db.getRow({...t,rowId}))
const put=(t,rowId,data)=>db.updateRow({...t,rowId,data})
const create=(t,rowId,data)=>db.createRow({...t,rowId,data,permissions:[]})
const digest=x=>createHash('sha256').update(x).digest('hex').slice(0,32)
const active=r=>r.status==='free'||r.status==='paid'&&['cash','live'].includes(r.mode)
const maybe=async(t,id)=>{if(virtual(t,id))return virtual(t,id);try{const r=await db.getRow({...t,rowId:id});return r?clean(r):null}catch(err){if(err.code===404)return null;throw err}}
const stamp=()=>new Date().toISOString()
const logTable=table('activity')
const parseEvent=r=>{
 if(typeof r.details!=='string')return r
 const mark=r.details.lastIndexOf('\n@gy:')
 if(mark<0)return r
 try{const meta=JSON.parse(r.details.slice(mark+5));const out={...r,details:r.details.slice(0,mark)};for(const k of ['start','end','limit','deadline','earlyFee','earlyUntil','department','rulebook','tier','format','faq','rules','prize','photo','link','asset','thumbnail','parts','reveal','includes','revision','position','level','reportsTo','role','message','publicEmail','teamEmail','github','instagram','linkedin','phone'])if(meta[k]!=null)out[k]=meta[k];return out}catch{return r}
}
const retired=new Map([['6b2a6a3100057afd8388','test 2'],['6b296e0500280f013d4d','TEST EVENT'],['6b29386200282e1706a8','klnlnkd'],['6b20f527001d9cce23b1','hh']])
const retiredListing=e=>retired.has(e.id)&&(e.id==='6b20f527001d9cce23b1'||retired.get(e.id)===e.title)
const publicEvent=r=>{
 const e=parseEvent({...r})
 if(e.category===3&&Date.parse(e.reveal)>Date.now())return {id:e.id,category:3,title:'Secret artist',state:'closed',details:'Artist reveal coming soon.',reveal:e.reveal,schedule:e.schedule,venue:'',fee:0}
 if(e.state==='open'&&Date.parse(e.deadline)<=Date.now())e.state='closed'
 if(e.category<=2&&e.state==='open'&&Number.isSafeInteger(e.earlyFee)&&e.earlyFee>=100&&e.earlyFee<e.fee&&Date.parse(e.earlyUntil)>Date.now()){
  e.regularFee=e.fee
  e.fee=e.earlyFee
 }
 return e
}
const isPass=id=>/^(?:festival|ex27)_pass_[123]$/.test(id)
const passEntry=(event,email)=>'in_'+digest(JSON.stringify([event,email]))
async function privileges(r){
 if(!isPass(r.event))return []
 const pass=parseEvent(await get(events,r.event))
 return Promise.all(pass.includes.map(async id=>{
 const e=publicEvent(await get(events,id))
 const mark=await maybe(logTable,passEntry(id,r.email))
 return {id,category:e.category,format:e.format,start:e.start,end:e.end,title:e.title,schedule:e.schedule,venue:e.venue.split(' [pin:')[0],entered:!!mark,available:['open','closed'].includes(e.state)}
 }))
}
const board=async()=> (await list(logTable,[Query.equal('kind',['rush'])])).map(r=>({player:'Pilot '+digest(r.actor).slice(0,6).toUpperCase(),score:+r.subject})).sort((a,b)=>b.score-a.score).slice(0,20)
if(req.method==='GET'&&path==='/api/board')return send(await board())
if(req.method==='GET'&&(path.startsWith('/media/')||path.startsWith('/images/'))){
 const id=path.split('/')[2]
 check(/^[a-zA-Z0-9_.-]{1,36}$/.test(id),'Invalid image',404)
 const e=publicEvent(await get(events,id))
 check(![4,5,10].includes(e.category)&&['open','closed','archive'].includes(e.state)&&e.asset,'Unavailable',404)
 if(storedAsset(e.asset)){
  const bytes=await loadPhoto(admin,e.asset,e.thumbnail&&path.endsWith('/small'))
  if(path.startsWith('/media/'))return send({src:'data:image/webp;base64,'+bytes.toString('base64')})
  return res.binary(bytes,200,{...headers,'content-type':'image/webp','cache-control':'private, max-age=300'})
 }
 const keys=Array.from({length:e.parts},(_,i)=>e.asset+'_'+i)
 const batch=await db.listRows({...events,queries:[Query.equal('$id',keys),Query.limit(keys.length)]})
 const chunks=new Map(batch.rows.map(r=>[r.$id,r.details]))
 check(keys.every(id=>chunks.has(id)),'Incomplete media',404)
 const parts=keys.map(id=>({details:chunks.get(id)}))
 if(path.startsWith('/images/'))return res.binary(Buffer.from(parts.map(r=>r.details).join(''),'base64'),200,{...headers,'content-type':'image/webp','cache-control':'private, max-age=300'})
 return send({src:'data:image/webp;base64,'+parts.map(r=>r.details).join('')})
}
function reserveCredit(id,fee){
 return new Promise((resolve,reject)=>{
  budgetQueue.push({id,fee,resolve,reject,commit:commitBudget})
  if(!draining)void drainBudget()
 })
}
async function commitBudget(batch){
 const kind='upi_budget_20270321'
 const credits=await list(logTable,[Query.equal('kind',['order_rejected'])])
 const restored=credits.filter(x=>x.kind==='order_rejected').reduce((n,x)=>n+Number(x.subject),0)
 check(Number.isSafeInteger(restored)&&restored>=0&&Number.isSafeInteger(ceiling+restored),'Invalid payment allowance.',503)
 let total=0
 for(let i=0;i<32;i++){
  const {rows}=await db.listRows({...logTable,queries:[Query.equal('kind',[kind]),Query.orderDesc('$createdAt'),Query.limit(1)]})
  total=Math.max(total,rows.length?Number(rows[0].subject):0)
  check(orderWindow()&&Number.isSafeInteger(total)&&total>=0,'Online payment limit reached.',409)
  let end=total
  const accepted=new Set()
  for(const item of batch){
   if(end+item.fee<=ceiling+restored){accepted.add(item);end+=item.fee}
  }
  check(accepted.size,'Online payment limit reached.',409)
  const slot='upi27_'+total
  const actor=accepted.size===1?[...accepted][0].id:digest(JSON.stringify([...accepted].map(x=>[x.id,x.fee])))
  try{await create(logTable,slot,{kind,subject:String(end),actor,at:stamp()})}
  catch(e){
   if(e.code!==409)throw e
   const next=await get(logTable,slot)
   check(next.kind===kind&&Number(next.subject)>total,'Cannot verify payment allowance.',503)
   total=Number(next.subject)
   await new Promise(resolve=>setTimeout(resolve,Math.random()*40))
   continue
  }
  // Each definite rejection can restore only its own share, once.
  for(const item of batch){
   if(accepted.has(item))item.resolve(accepted.size===1?slot:digest(slot+':'+item.id))
   else item.reject({msg:'Online payment limit reached.',code:409})
  }
  return
 }
 check(false,'Payments busy. Please retry.',503)
}
// Store the business operation and its effects together. Callback, webhook
// and reconciliation share the same capture identity, even across processes.
async function settle(row, apply){
 for(let attempt=0;attempt<4;attempt++){
  const { $id:transactionId }=await db.createTransaction({ttl:60})
  try{
   const ledger={...logTable,transactionId}, registrations={...regs,transactionId}
   const current=await get(registrations,row.id)
   const receipt=(id,kind,subject)=>create(ledger,id,{kind,actor:row.id,subject,at:stamp()})
   const changed=await apply(current,ledger,registrations,receipt)
   await db.updateTransaction({transactionId,...(changed?{commit:true}:{rollback:true})})
   return
  }catch(err){
   await db.updateTransaction({transactionId,rollback:true}).catch(()=>{})
   if(err.msg||![409,404].includes(err.code)||attempt===3)throw err
   await new Promise(resolve=>setTimeout(resolve,25*(attempt+1)))
  }
 }
}
async function children(t,id){
 const orderid='group_'+id
 return (await list(t,[Query.equal('orderid',[orderid])])).filter(row=>row.orderid===orderid)
}
async function capture(r,p,modeForOrder=mode){
 if(modeForOrder==='live')check(p.method==='upi'&&p.international===false&&p.amount_refunded===0,'Payment needs organiser review.',409)
 check(r&&p.order_id===r.orderid&&p.currency==='INR'&&r.fee===p.amount&&p.status==='captured'&&p.id&&r.mode===modeForOrder,'Payment not confirmed',409)
 await settle(r,async(current,ledger,registrations,receipt)=>{
  check(current.mode===modeForOrder&&current.orderid===p.order_id&&current.fee===p.amount,'Order changed',409)
  if(current.status!=='pending'){
   check(['paid','review','refunded'].includes(current.status)&&current.payment===p.id,'Payment conflict',409)
   return false
  }
  check(!current.payment||current.payment===p.id,'Payment conflict',409)
  await receipt('po_'+digest([modeForOrder,p.order_id].join(':')),'capture_order',digest(p.id))
  await receipt('pp_'+digest([modeForOrder,p.id].join(':')),'capture_pay',digest(p.order_id))
  for(const child of await children(registrations,current.id)){
   check(child.mode===current.mode&&child.status==='creating','Group entry needs review.',409)
   await put(registrations,child.id,{status:'paid'})
  }
  await put(registrations,current.id,{status:'paid',payment:p.id})
  return true
 })
}
async function applyRefund(f){
 check(typeof f.id==='string'&&/^rfnd_\w+$/.test(f.id)&&typeof f.payment_id==='string'&&/^pay_\w+$/.test(f.payment_id),'Invalid refund identity',400)
 const original=await find(regs,'payment',f.payment_id)
 check(original&&original.mode===mode,'Waiting for capture',409)
 const key='pr_'+digest(mode+':'+f.id)
 await settle(original,async(r,ledger,registrations,receipt)=>{
  check(r.mode===mode&&r.payment===f.payment_id,'Payment changed',409)
  check(Number.isSafeInteger(f.amount)&&f.amount>0&&f.amount<=r.fee&&(!f.currency||f.currency==='INR'),'Invalid refund amount')
  const prior=await maybe(ledger,key)
  if(prior){
   check(prior.actor===r.id&&prior.kind==='refund_done'&&prior.subject===String(f.amount),'Refund conflict',409)
   return false
  }
  if(r.status==='refunded')return false
  check(['paid','review'].includes(r.status),'Waiting for capture',409)
  const parts=await list(ledger,[Query.equal('kind',['refund_done']),Query.equal('actor',[r.id])])
  const before=parts.reduce((sum,row)=>sum+Number(row.subject),0)
  const total=before+f.amount
  check(Number.isSafeInteger(total)&&total<=r.fee,'Refund total needs review',409)
  // Concurrent partial refunds cannot both advance the same prior balance.
  await receipt('ps_'+digest(r.id+':'+before),'refund_step',String(total))
  await receipt(key,'refund_done',String(f.amount))
  const fullRefund=total===r.fee
  for(const row of [r,...await children(registrations,r.id)]){
   await put(registrations,row.id,{status:fullRefund?'refunded':'review'})
   if(!fullRefund)continue
  const target=isPass(row.event)?parseEvent(await get({...events,transactionId:ledger.transactionId},row.event)).includes:[row.event]
  const locks=await list(ledger,[Query.equal('actor',[row.id]),Query.equal('kind',['seat'])])
  for(const lock of locks)await db.deleteRow({...ledger,rowId:lock.id})
  for(const event of new Set(target)){
   const memberId='tm_'+digest(JSON.stringify([event,row.email]))
   const member=await maybe(ledger,memberId)
   if(member?.kind==='team'&&member.actor===memberId.slice(3))await db.deleteRow({...ledger,rowId:memberId})
  }
  }
  return true
 })
}
// A failed attempt does not close an order. A later capture takes precedence.
async function failedAttempt(r,p){
 check(r&&p.status==='failed'&&/^pay_\w+$/.test(p.id)&&r.orderid===p.order_id&&r.fee===p.amount&&p.currency==='INR','Invalid failed payment',409)
 const code=String(p.error_code||'failed').replace(/[^A-Z0-9_-]/gi,'').slice(0,50)
 await create(logTable,'pf_'+digest(r.mode+':'+p.id),{kind:'payment_failed',actor:r.id,subject:p.id+' · '+code,at:stamp()})
   .catch(e=>{if(e.code!==409)throw e})
}
async function reconcileOrder(r){
 if(!['test','live'].includes(r.mode)||!gateways[r.mode]||r.status!=='pending'||!r.orderid)return
 const payments=await gateway(()=>readWithBackoff(()=>gateways[r.mode].razor.orders.fetchPayments(r.orderid)))
 const p=payments.items.find(x=>x.status==='captured'&&x.captured===true&&x.amount_refunded===0&&x.order_id===r.orderid&&x.amount===r.fee&&x.currency==='INR')
 for(const item of payments.items.filter(x=>x.status==='failed'))await failedAttempt(r,item)
 if(!p){
 if(r.mode==='live')check(!payments.items.some(x=>['captured','authorized'].includes(x.status)),'Payment is being reviewed. Do not pay again.',409)
 return
 }
 const current=await get(regs,r.id)
 if(current.status!=='pending'||current.orderid!==r.orderid){Object.assign(r,current);return}
 await capture(current,p,r.mode)
 Object.assign(r,await get(regs,r.id))
}
async function recoverOrders(rows){
 const pending=rows.filter(r=>['test','live'].includes(r.mode)&&r.status==='pending'&&r.orderid).sort((a,b)=>Number(b.mode==='live')-Number(a.mode==='live'))
 await Promise.all(pending.slice(0,3).map(r=>reconcileOrder(r).catch(()=>error('Order status unavailable'))))
}
const gatewayTable=table('activity')
let publicRows,setting
const readSettings=()=>db.listRows({...gatewayTable,queries:[Query.equal('$id',['gateway_mode','display_mode']),Query.limit(2)]})
const settings=async()=>{
 const {rows}=await readSettings()
 display=rows.some(r=>r.$id==='display_mode'&&r.kind==='display'&&r.subject==='on')
 return rows.find(r=>r.$id==='gateway_mode')
}
if(path==='/api/events'&&req.method==='GET'){
 // One settings query for both switches, shared only by concurrent public reads.
 if(!settingsFlight)settingsFlight=readSettings().finally(()=>{settingsFlight=null})
 if(!catalogueFlight)catalogueFlight=list(events,[Query.equal('category',catalogueCategories),Query.equal('state',['open','closed','archive']),Query.orderDesc('$createdAt')]).finally(()=>{catalogueFlight=null})
 const [catalogue,config]=await Promise.all([catalogueFlight,settingsFlight])
 display=config.rows.some(r=>r.$id==='display_mode'&&r.kind==='display'&&r.subject==='on')
 setting=config.rows.find(r=>r.$id==='gateway_mode')
 publicRows=display?[...displayItems,...displayContent]:catalogue
}else if(['/checkout','/resume-order','/register','/dashboard','/gateway','/save-pass','/me','/reconcile-test','/save','/delete','/display-mode'].includes(path))setting=await settings()
const checkout=setting&&Object.hasOwn(gateways,setting.subject)?setting.subject:'off'
let mode=path==='/webhook'?preferred:checkout
let {key,secret,hook,razor}=gateways[mode]||{}
if(path==='/api/events'&&req.method==='GET'){
// Only coalesce simultaneous public reads. Registration always checks the database.
const entries=publicRows.map(publicEvent).sort((a,b)=>(a.position??10000)-(b.position??10000))
for(const e of entries){
 if(e.category>3&&e.category!==14)continue
 if(retiredListing(e)&&checkout!=='test')Object.assign(e,{state:'closed',retired:true})
 if(e.fee&&(e.fee<100||(checkout==='off'&&(enabled||env.CASH_DESK!=='yes'))||checkout==='live'&&!orderWindow())&&e.state==='open')e.state='closed'
}
for(const e of entries)if(e.category===14&&e.includes?.some(id=>!entries.some(t=>t.id===id&&t.state==='open')))e.state='closed'
return send({display,mode:!enabled&&env.CASH_DESK==='yes'?'cash':checkout,content:entries.filter(r=>r.category>=4&&r.category<90),events:entries.filter(r=>r.category<4).sort((a,b)=>(a.state==='archive')-(b.state==='archive'))})}
check(post,'Not found',404)
const raw=Buffer.from(req.bodyBinary??req.bodyText??'')
check(raw.length<100000)
if(path==='/webhook'){
 mode=Object.keys(gateways).find(m=>gateways[m].hook&&equal(mac(gateways[m].hook,raw),req.headers['x-razorpay-signature']))
 check(mode,'Bad signature',403)
}

let b
try{b=JSON.parse(raw.toString())}catch{check(false,'Invalid JSON',400)}
check(b&&typeof b==='object'&&!Array.isArray(b),'Expected a JSON object',400)
if(path==='/webhook'){
 if(b.event==='payment.failed'){
  const p=b.payload?.payment?.entity
  check(/^order_\w+$/.test(p?.order_id||''),'Invalid order')
  const r=await find(regs,'orderid',p.order_id)
  check(r?.mode===mode,'Order not yet linked',409)
  await failedAttempt(r,p)
 }
 if(['refund.created','refund.failed'].includes(b.event)){
  const f=b.payload?.refund?.entity
  check(/^rfnd_\w+$/.test(f?.id||'')&&/^pay_\w+$/.test(f?.payment_id||''),'Invalid refund')
  const r=await find(regs,'payment',f.payment_id)
  check(r&&r.mode===mode&&f.amount>0&&Number.isInteger(f.amount)&&f.amount<=r.fee&&(!f.currency||f.currency==='INR'),'Check refund',409)
  const failed=b.event==='refund.failed'
  await create(logTable,(failed?'ff_':'fp_')+digest(mode+':'+f.id),{kind:failed?'refund_failed':'refund_pending',actor:r.id,subject:f.id,at:stamp()}).catch(e=>{if(e.code!==409)throw e})
 }
 if(b.event==='payment.captured')check(/^order_\w+$/.test(b.payload?.payment?.entity?.order_id||'')&&/^pay_\w+$/.test(b.payload?.payment?.entity?.id||''),'Invalid capture',400)
 if(b.event==='refund.processed')check(b.payload?.refund?.entity,'Invalid refund',400)
if(b.event==='payment.captured'){
let p=b.payload.payment.entity,r=await find(regs,'orderid',p.order_id)
check(r,'Order not yet linked',409);await capture(r,p)}
if(b.event==='refund.processed')await applyRefund(b.payload.refund.entity)
return send({ok:true})}
const text=(k,max=120,required=true)=>{let v=b[k];check(typeof v==='string'&&!v.includes('\0')&&v.trim().length<=max&&(!required||v.trim()),'Check '+k);return v.trim()}

const activity=table('activity'),cash=env.CASH_DESK==='yes'&&!enabled
const record=async(kind,actor,subject,rowId=ID.unique())=>{
try{await create(activity,rowId,{kind,actor,subject,at:new Date().toISOString()})}
catch(e){if(e.code===409)check(false,'Already processed. Refresh to see the current status.',409);throw e}}
const member='__Host-participant=',attributes='; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age='
const cookieValue=name=>req.headers.cookie?.split(/;\s*/).find(c=>c.startsWith(name))?.slice(name.length)
if(path==='/email-code'){
 const email=text('email',200).toLowerCase()
 check(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email),'Enter a valid email address.')
 const actor=digest(email),minute=Math.floor(Date.now()/60000)
 // Bound sends per address even when an email provider is slow.
 const recent=await db.listRows({...activity,queries:[Query.equal('subject',[actor]),Query.limit(10),Query.orderDesc('$createdAt')]})
 check(recent.rows.filter(row=>row.actor===actor&&row.kind==='otp-send'&&Date.parse(row.at)>Date.now()-3600000).length<10,'Hourly code limit reached. Try Google or wait for the next hour.',429)
 for(const slot of [minute-1,minute]){
 const prior=await maybe(activity,digest('send:'+actor+':'+slot))
 if(prior&&Date.now()-Date.parse(prior.at)<60000)check(false,'Please wait a minute before requesting another code.',429)
 }
 await record('otp-send',actor,actor,digest('send:'+actor+':'+minute))
 try{
 const token=await new Account(client()).createEmailToken({userId:ID.unique(),email})
 headers['set-cookie']='__Host-otp='+token.$id+attributes+'900'
 return send({ok:true})
 }catch{check(false,'Unable to send a code. Try again in one minute.',429)}
}
if(path==='/confirm'){
 const tokenId=cookieValue('__Host-otp='),secret=text('code',12)
 check(tokenId&&/^\d{6,12}$/.test(secret),'Request a code and enter it here.')
 let ok=false
 for(let i=0;i<5;i++){
 try{await record('otp-attempt','participant',digest(tokenId),digest('otp:'+tokenId+':'+i));ok=true;break}
 catch(e){if(e.code!==409)throw e}
 }
 check(ok,'Request a new code.',429)
 try{
 const session=await new Account(admin).createSession({tokenId,secret})
 check(session.secret)
 headers['set-cookie']=member+encodeURIComponent(session.secret)+attributes+'86400'
 return send({ok:true})
 }catch{check(false,'Invalid or expired code.',401)}
}
const challenge='__Host-gyanith-challenge='
if(path==='/google-start'){
 const nonce=randomBytes(32).toString('base64url')
 headers['set-cookie']=challenge+nonce+attributes+'300'
 return send({nonce,clientId:audience})
}
if(path==='/google-login'){
 const nonce=cookieValue(challenge)
 check(nonce&&/^[A-Za-z0-9_-]{43}$/.test(nonce),'Refresh the page and sign in again.',401)
 const idToken=text('credential',8192)
 const ticket=await googleClient.verifyIdToken({idToken,audience}).catch(()=>null)
 const claim=ticket?.getPayload()
 check(claim?.sub&&claim.nonce===nonce&&claim.email_verified===true&&claim.exp>Date.now()/1000&&claim.iat>=Date.now()/1000-300,'Google sign-in expired. Refresh and try again.',401)
 const email=String(claim.email||'').trim().toLowerCase()
 check(email.length<=200&&/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)&&
 (email.endsWith('@gmail.com')||claim.hd?.toLowerCase()===email.split('@')[1]),'Choose a Gmail or Google Workspace address verified by Google.',403)
 // Each challenge can issue at most one session. No Google tokens are stored.
 await record('google-login','participant','used','gln_'+digest(nonce))
 const session='g.'+randomBytes(32).toString('base64url')+'.'+Buffer.from(email).toString('base64url')
 await record('participant-session',digest('google:'+claim.sub),digest(email),'gs_'+digest(session))
 headers['set-cookie']=member+session+attributes+'86400'
 return send({ok:true})
}
if(path==='/code')return send({error:'Refresh the page to sign in.'},410)
async function reserveSeats(targets,bundle,email,id,held){
 for(const target of targets.sort((a,b)=>a.id.localeCompare(b.id))){
 check(target.category<4&&target.state==='open','One of the selected events is no longer open.',409)
 const single=digest(JSON.stringify([target.id,email]))
 check(!retiredListing(target),'A selected event is closed.',409)
 const previous=await maybe(regs,single)
 if(bundle)check(!previous||previous.mode==='test'&&!await maybe(regs,digest('real:'+single)),'You already have a registration for '+target.title,409)
 const oldClaim=await maybe(activity,'cl_'+single)
 const oldTest=oldClaim&&(await maybe(regs,oldClaim.actor))?.mode==='test'
 const claim=(oldTest?'rc_':'cl_')+single
 try{await create(activity,claim,{kind:'claim',actor:id,subject:target.id,at:stamp()});held.push(claim)}
 catch(err){if(err.code!==409)throw err;check(false,'Already reserved or included in a pass: '+target.title,409)}
 if(target.limit){
 const prior=await list(regs,[Query.equal('event',[target.id])])
 const used=new Set(prior.filter(r=>r.mode!=='test'&&!['refunded','failed'].includes(r.status)).map(r=>r.id))
 const locks=await list(activity,[Query.equal('subject',[target.id]),Query.equal('kind',['seat'])])
 const legacyTest=new Set(prior.filter(r=>r.mode==='test').map(r=>r.id))
 for(const lock of locks)if(!legacyTest.has(lock.actor))used.add(lock.actor)
 check(used.size<target.limit,target.title+' is full.',409)
 let reserved=false
 let taken=new Set(locks.map(l=>l.id))
 let attempts=0,refreshAt=8
 // Spread simultaneous registrations across free seats instead of racing for slot zero.
 const offset=parseInt(id.slice(0,8),16)%target.limit
 for(let step=0;step<target.limit&&attempts<200;step++){
 if(attempts===refreshAt){ refreshAt+=8
  const fresh=await list(activity,[Query.equal('subject',[target.id]),Query.equal('kind',['seat'])])
  taken=new Set(fresh.map(l=>l.id))
 }
 const i=(offset+step)%target.limit
 const slotId='sl_'+digest(target.id+':'+i)
 const testSlot=taken.has(slotId)&&legacyTest.has(locks.find(l=>l.id===slotId)?.actor)
 if(taken.has(slotId)&&!testSlot)continue
 attempts++
 const key=testSlot?'rl_'+digest(target.id+':'+i):slotId
 try{await create(activity,key,{kind:'seat',actor:id,subject:target.id,at:stamp()});held.push(key);reserved=true;break}
 catch(err){if(err.code!==409)throw err}
 }
 check(reserved,'Seats are being reserved. Please retry.',409)
 }
 }
}
async function issueOrder(id,data,amount,release){
let allowance,issuedOrder
try{
if(mode==='live')allowance=await reserveCredit(id,amount)
const o=await gateway(()=>razor.orders.create({amount:amount,currency:'INR',receipt:id,notes:paymentNotes(data)}).catch(async err=>{
 if(allowance&&[400,401,403,422].includes(err?.statusCode)){
  await create(logTable,'rej_'+allowance,{kind:'order_rejected',actor:id,subject:String(amount),at:stamp()})
 }
 throw err
}))
issuedOrder=o?.id
check(o?.id&&o.amount===amount&&o.currency==='INR','Unexpected Razorpay order',500)
await put(regs,id,{orderid:o.id,status:'pending'})
return send({id,reference:data.passcode,notes:paymentNotes(data),order:o.id,order_id:o.id,currency:'INR',key,amount:amount})
}catch(err){
 if(allowance&&!issuedOrder&&!(await maybe(logTable,'rej_'+allowance))){
  await record('order_review',id,'Uncertain gateway response')
  check(false,'Order needs review. Check Passport before retrying.',409)
 }
 if(issuedOrder){
  await record('order_review',id,issuedOrder)
  check(false,'Order needs review. Check Passport before retrying.',409)
 }
 await release();throw err}}

let participantEmail
if(['/participant-profile','/save-participant','/find-participant','/checkout','/resume-order','/verify','/reconcile-test','/waitlist','/refund-request','/register','/me','/signout','/identity','/team','/score'].includes(path)){
const token=req.headers.cookie?.split(/;\s*/).find(x=>x.startsWith(member))?.slice(member.length)
check(token,'Please sign in first.',401)
let u
if(token.startsWith('g.')){
 const key='gs_'+digest(token)
 const session=await maybe(activity,key)
 if(path==='/signout'){
  if(session?.kind==='participant-session')await db.deleteRow({...activity,rowId:key}).catch(e=>{if(e.code!==404)throw e})
  headers['set-cookie']=member+attributes+'0'
  return send({ok:true})
 }
 check(session?.kind==='participant-session'&&Date.parse(session.at)>Date.now()-86400000,'Session expired. Sign in again.',401)
 const email=Buffer.from(token.split('.')[2]||'','base64url').toString('utf8')
 check(session.subject===digest(email),'Sign in again.',401)
 u={email,emailVerification:true,$id:session.actor}
}else{
 // Existing signed-in participants may finish checkout during migration.
 const a=new Account(client().setSession(decodeURIComponent(token)))
 if(path==='/signout'){
 headers['set-cookie']=member+attributes+'0'
 await a.deleteSession({sessionId:'current'}).catch(()=>{})
 return send({ok:true})}
 u=await a.get().catch(()=>null)
}
check(u?.emailVerification,'Please sign in with a verified email.',401)
const email=u.email.toLowerCase()
participantEmail=email
const player='rush_'+digest(u.$id).slice(0,28)
if(path==='/score'){
 check(Number.isInteger(b.score)&&b.score>0&&b.score<1e7,'Invalid score')
 check(replayRun(b.seed,b.steps,b.moves)===b.score,'Run could not be verified.')
 const prev=await maybe(activity,player)
 const recordScore={kind:'rush',actor:u.$id,subject:String(b.score),at:stamp()}
 if(!prev)await create(activity,player,recordScore)
 else if(b.score>+prev.subject)await put(activity,player,recordScore)
 return send({player:'Pilot '+digest(u.$id).slice(0,6).toUpperCase(),score:Math.max(b.score,+(prev?.subject||0))})
}
const meKey=digest(email)
const directory=participants({email,meKey,table,maybe,find,create,put,check,text,b,record,stamp,digest})
if(path==='/participant-profile')return send({email,profile:await directory.mine()})
if(path==='/save-participant')return send({profile:await directory.save()})
if(path==='/find-participant')return send(await directory.lookup())
// A cart has one paying registration and one private registration per
// attendee and event. A linked row never has a gateway order of its own.
if(path==='/checkout'){
 const owner=await directory.mine()
 check(owner,'Complete your profile before booking.',403)
 check(Array.isArray(b.items)&&b.items.length>0&&b.items.length<=8,'Choose up to eight items.')
 const lines=[],seen=new Set()
 let total=0
 for(const item of b.items){
  check(typeof item?.event==='string'&&/^[\w.-]{1,36}$/.test(item.event),'Invalid event')
  const e=publicEvent(await get(events,item.event)),bundle=e.category===14&&isPass(e.id)
  check((bundle||e.category>=0&&e.category<4)&&e.state==='open'&&!retiredListing(e),'Registration closed. Refresh the programme.',409)
  check(Number.isSafeInteger(e.fee)&&(e.fee===0||e.fee>=100)&&e.fee===item.fee&&(!bundle||item.revision===e.revision),'Price or pass changed. Refresh the programme.',409)
  check(!!e.display===display,'The public programme changed. Refresh before booking.',409)
  const team=e.category<=2&&e.format==='Team'
  const ids=item.members||[]
  check(Array.isArray(ids)&&ids.length<=39&&new Set(ids).size===ids.length,'Check the member list.')
  check(!ids.length||team||e.category===1,'Individual registration only.')
  check(!team||ids.length>0,'Add at least one teammate.')
  const people=[owner,...await Promise.all(ids.map(uid=>directory.resolve(uid)))]
  const targets=bundle?await Promise.all(e.includes.map(async k=>publicEvent(await get(events,k)))):[e]
  const code=team?randomBytes(6).toString('hex').toUpperCase():null
  for(const p of people){
   for(const target of targets){
    const claim=JSON.stringify([target.id,p.email])
    check(!seen.has(claim),'An event is already included in this cart.',409)
    seen.add(claim)
   }
   const single=digest(JSON.stringify([e.id,p.email]))
   lines.push({p,e,targets,bundle,single,code,captain:p===owner})
  }
  total+=e.fee*(team?1:people.length)
 }
 check(lines.length<=40&&seen.size<=48&&Number.isSafeInteger(total)&&total===b.total,'Check your cart size and total.')
 check(!total||b.checkout===(cash?'cash':checkout)&&b.checkout!=='off','Payments unavailable. Refresh before retrying.',409)
 check(!total||mode!=='live'||orderWindow(),'Online payments closed.',409)
 const sandbox=!!total&&mode==='test'
 check(!total||!cash||lines.length===1,'At the cash desk, book one individual entry at a time.')
 const held=[],created=[]
 const release=async()=>{
  for(const rowId of created.reverse())await db.deleteRow({...regs,rowId})
  for(const rowId of held.reverse())await db.deleteRow({...activity,rowId})
 }
 const linked=async(id,kind,actor,subject)=>{
  await create(activity,id,{kind,actor,subject,at:stamp()})
  held.push(id)
 }
 try{
  for(const line of lines){
   const {e,p,single,bundle,targets,code,captain}=line
   const previous=await maybe(regs,single)
   const id=line.id=sandbox?digest('sandbox:'+single):previous?.mode==='test'?digest('real:'+single):single
   check(!await maybe(regs,id),'Already registered or pending. Check Registrations.',409)
   if(!sandbox){
    await reserveSeats(targets,bundle,p.email,id,held)
    if(code){
     await linked('tm_'+single,'team',single,code)
     if(captain)await linked('tc_'+code,'captain',single,code)
    }
   }
   if(bundle)check(parseEvent(await get(events,e.id)).revision===e.revision,'Pass changed. Reopen the cart.',409)
   const root=lines[0].id
   line.data={passcode:randomBytes(16).toString('hex'),event:e.id,title:e.title,name:p.name,email:p.email,college:p.college,phone:p.phone,created:stamp(),
    fee:id===root?total:0,mode:total?(cash?'cash':mode):'free',status:total?'creating':'free',
    ...(id===root?{}:{orderid:'group_'+root})}
  }
  // Stage registrations together so a failed free cart cannot issue a partial set of QRs.
  if(lines.length>1){
   const {$id:transactionId}=await db.createTransaction({ttl:60})
   try{
    for(const line of lines)await create({...regs,transactionId},line.id,line.data)
    await db.updateTransaction({transactionId,commit:true})
   }catch(err){
    await db.updateTransaction({transactionId,rollback:true}).catch(()=>{})
    if(await maybe(regs,lines[0].id))return send({error:'Check your registrations before retrying.'},409)
    throw err
   }
   created.push(...lines.map(x=>x.id))
  }else{
   const first=lines[0]
   if(cash&&total)first.data.status='pending'
   await create(regs,first.id,first.data)
   created.push(first.id)
  }
 }catch(err){await release();if(err.code===409&&!err.msg)check(false,'An attendee already has an entry or team.',409);throw err}
 if(!sandbox)for(const {targets,p} of lines)for(const t of targets){
  const rowId='wl_'+digest(JSON.stringify([t.id,p.email]))
  if(await maybe(activity,rowId).catch(()=>null))await db.deleteRow({...activity,rowId}).catch(()=>{})
 }
 const {id,data}=lines[0]
 if(!total||cash)return send({id,cash:!!total})
 return await issueOrder(id,data,total,release)
}
if(path==='/resume-order'){
 const r=await maybe(regs,text('id',36))
 check(r&&r.email===email&&r.mode===checkout&&checkout==='live'&&orderWindow()&&r.status==='pending'&&/^order_\w+$/.test(r.orderid),'Check your order status before retrying.',409)
 await reconcileOrder(r)
 check(r.status==='pending','Payment already confirmed. Refresh Registrations.',409)
 const entries=[r,...await children(regs,r.id)]
 for(const row of entries){
  const detail=publicEvent(await get(events,row.event))
  check(detail.state==='open'&&!retiredListing(detail),'Booking closed. Contact organisers.',409)
 }
 return send({id:r.id,order_id:r.orderid,key,amount:r.fee,currency:'INR',notes:paymentNotes(r)})
}

async function rosterOrder(code,people){
 const captain=await maybe(activity,'tc_'+code)
 return people.sort((a,b)=>Number(b.actor===captain?.actor)-Number(a.actor===captain?.actor)||a.at.localeCompare(b.at)||a.actor.localeCompare(b.actor))
}
const waitKey=event=>'wl_'+digest(JSON.stringify([event,email]))
async function entitlement(event,ident){
 let single=await maybe(regs,ident);if(single?.mode==='test')single=await maybe(regs,digest('real:'+ident))
 if(single?.event===event&&active(single))return single
 const hold=await maybe(activity,'rc_'+ident)||await maybe(activity,'cl_'+ident)
 if(hold?.kind!=='claim'||hold.subject!==event)return null
 const pass=await maybe(regs,hold.actor)
 return pass&&active(pass)&&isPass(pass.event)&&parseEvent(await get(events,pass.event)).includes.includes(event)?pass:null
}
if(path==='/waitlist'){
 const event=text('event',36),rowId=waitKey(event),existing=await maybe(activity,rowId)
 if(b.leave){
 if(existing?.actor===meKey)await db.deleteRow({...activity,rowId})
 return send({ok:true})
 }
 const eventRow=publicEvent(await get(events,event))
 check(eventRow.limit&&eventRow.category<4&&eventRow.state==='open','This event has no open waiting list.',409)
 check(!await maybe(activity,'cl_'+digest(JSON.stringify([event,email])))&&!await maybe(regs,digest(JSON.stringify([event,email]))),'Already reserved.',409)
 const seats=new Set((await list(activity,[Query.equal('subject',[event]),Query.equal('kind',['seat'])])).map(x=>x.actor))
 for(const r of await list(regs,[Query.equal('event',[event])]))if(!['failed','refunded'].includes(r.status))seats.add(r.id)
 check(seats.size>=eventRow.limit,'Places are available. Use Register to book.',409)
 if(!existing)await record('wait',meKey,event,rowId)
 return send({ok:true})
}
if(path==='/refund-request'){
 let id=digest(JSON.stringify([text('event',36),email])),reg=await maybe(regs,id)
 const real=reg?.mode==='test'?await maybe(regs,digest('real:'+id)):reg
 reg=real||await maybe(regs,digest('sandbox:'+id))||reg
 if(reg)id=reg.id
 check(reg?.email===email&&reg.status==='paid'&&reg.fee>0,'Only paid orders can be reviewed.',409)
 if(!await maybe(activity,'rf_'+id))await record('refund_request',id,reg.event,'rf_'+id)
 return send({ok:true})
}
if(path==='/team'){
 const event=text('event',36),id=digest(JSON.stringify([event,email])),reg=await entitlement(event,id)
 check(reg?.email===email&&active(reg),'A confirmed registration is required.',403)
 const memberId='tm_'+id
 if(b.leave){const old=await get(activity,memberId);check(old.actor===id&&old.kind==='team');await db.deleteRow({...activity,rowId:memberId});return send({ok:true})}
 const eventRow=await get(events,event)
 const format=parseEvent(eventRow).format
 check(eventRow.category<=2&&format==='Team','Solo entry only')
 if(b.remove){
 const mine=await get(activity,memberId),key=text('remove',32)
 check(mine.kind==='team'&&mine.actor===id&&key!==id,'Invalid team member.',403)
 const people=await rosterOrder(mine.subject,await list(activity,[Query.equal('subject',[mine.subject]),Query.equal('kind',['team'])]))
 check(people[0]?.actor===id&&people.some(p=>p.actor===key),'Captain access required.',403)
 await db.deleteRow({...activity,rowId:'tm_'+key})
 return send({ok:true})
 }
 const code=b.create?randomBytes(6).toString('hex').toUpperCase():text('invite',12).toUpperCase()
 check(/^[A-F0-9]{12}$/.test(code),'Invalid invite code')
 if(!b.create){
 const group=await list(activity,[Query.equal('subject',[code]),Query.equal('kind',['team'])])
 check(group.length&&group.length<40,'Invite unavailable')
 const leader=await entitlement(event,group[0].actor);check(leader&&digest(JSON.stringify([event,leader.email]))===group[0].actor,'This invite is for a different event.')
 }
 await record('team',id,code,memberId)
 if(b.create)await record('captain',id,code,'tc_'+code)
 return send({code})
}
if(path==='/identity'){
 const ids=new Set()
 const mine=await list(regs,[Query.equal('email',[email])])
 for(const r of mine)if(active(r)&&r.email===email){
 ids.add(r.event)
 if(isPass(r.event))for(const id of parseEvent(await get(events,r.event)).includes)ids.add(id)
 }
 return send({email,registered:[...ids],pending:mine.filter(r=>r.email===email&&r.mode==='live'&&r.status==='pending').map(r=>r.event)})
}
if(path==='/me'){
 const rows=await list(regs,[Query.equal('email',[email]),Query.orderDesc('$createdAt')])
 await recoverOrders(rows)
 async function roster(event){
 const id=digest(JSON.stringify([event,email]))
 const team=await maybe(activity,'tm_'+id)
 if(!team)return {}
 const members=await rosterOrder(team.subject,await list(activity,[Query.equal('subject',[team.subject]),Query.equal('kind',['team'])]))
 const captain=members[0]?.actor===id
 const people=await Promise.all(members.map(async m=>{
 const who=await entitlement(event,m.actor)
 return {firstName:who?.name.split(' ')[0]||'Inactive',self:m.actor===id,key:captain?m.actor:undefined}
 }))
 return {team:team.subject,members:people.length,captain,people}
 }
 const waiting=(await list(activity,[Query.equal('kind',['wait']),Query.equal('actor',[meKey])])).map(x=>x.subject)
 return send({email,waiting,rows:await Promise.all(rows.filter(r=>r.email===email).map(async r=>{
 const valid=active(r),raw=await maybe(events,r.event),e=raw?publicEvent(raw):null
 const access=await privileges(r)
 if(valid)await Promise.all(access.filter(entry=>entry.category<=2&&entry.format==='Team').map(async entry=>{
 Object.assign(entry,await roster(entry.id))
 }))
 const entered=valid&&!!(await maybe(activity,'in_'+r.id))
 const requested=r.status==='paid'&&!!await maybe(activity,'rf_'+r.id)
 return {access,entered,requested,linked:r.orderid?.startsWith('group_')||false,bookingId:r.id,resumable:checkout==='live'&&r.mode==='live'&&r.status==='pending'&&!!r.orderid&&e?.state==='open'&&orderWindow()&&r.event!=='6b20f527001d9cce23b1',format:e?.format,category:e?.category,start:e?.start,end:e?.end,name:r.name,event:r.event,...(valid&&e?.category<=2&&e.format==='Team'?await roster(r.event):{}),id:r.passcode||r.id,title:r.title,fee:r.fee,status:r.status,mode:r.mode,schedule:e?.schedule,venue:e?.venue?.split(' [pin:')[0],qr:valid?await QRCode.toDataURL(r.passcode||r.id,{errorCorrectionLevel:'H',scale:9,margin:4}):null}
 }))})
}
if(path==='/register')check(email===text('email',200).toLowerCase(),'Use your signed-in email.')
}
if(path==='/register'){
const e=publicEvent(await get(events,text('event',36)))
check(!!e.display===display&&(!e.display||e.state==='open'),'The public programme changed. Refresh before booking.',409)
const sandbox=!!e.fee&&mode==='test'
const email=text('email',200).toLowerCase();const regularId=digest(JSON.stringify([e.id,email]))
const legacy=await maybe(regs,regularId)
const existing=legacy?.mode==='test'&&!sandbox?await maybe(regs,digest('real:'+regularId)):legacy
// The verified account and event determine a stable registration key across devices.
if(mode==='live'&&existing?.mode==='live'&&existing.status==='creating')check(false,'Order processing. Check Passport before retrying.',409)
if(mode==='live'&&existing?.status==='pending'&&existing.mode==='live'&&existing.orderid){
 await reconcileOrder(existing)
 check(existing.status==='pending','Already paid. Open Passport for your QR.',409)
}
check(sandbox||!retiredListing(e)||existing?.status==='pending','This listing is closed. Existing entries remain in Passport.',409)
const bundle=e.category===14&&isPass(e.id)
check((e.category<4||bundle)&&e.state==='open'&&e.fee===b.fee,'Reopen registration to see current fees.',409)
check(!e.fee||cash||(Number.isSafeInteger(e.fee)&&e.fee>=100),'Minimum payment is ₹1.')
if(e.fee&&mode==='live')check(orderWindow()&&e.id!=='6b20f527001d9cce23b1','Online payments closed.',409)
check(!e.fee||checkout!=='off'||cash,'Payments disabled')
check(!e.fee||!b.checkout||b.checkout===(cash?'cash':checkout),'Payment mode changed. Reopen registration.',409)
if(bundle)check(e.revision===b.revision,'Pass updated. Reopen registration.',409)
const name=text('name'),college=text('college',180).replace(/\s+/g,' '),phone=text('phone',18)
const hostEmail=/@nitpy[.]ac[.]in$/i.test(email)
const nitName=/^(?:nitpy|nitpuducherry|nitpondicherry|nationalinstituteoftechnology(?:puducherry|pondicherry))(?:karaikal)?$/.test(college.toLowerCase().replace(/[^a-z]/g,''))
check(hostEmail?college==='NIT Puducherry':!nitName,'NIT Puducherry students must use their @nitpy.ac.in address. Other students should enter their own college.')
check(name.length>=2&&college.length>=2,'Enter your full name and college.')
check(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)&&/^\+?[0-9]{10,15}$/.test(phone),'Check email and phone')
const id=sandbox?digest('sandbox:'+regularId):legacy?.mode==='test'?digest('real:'+regularId):regularId
const data={passcode:randomBytes(16).toString("hex"),event:e.id,title:e.title,name,email,college,phone,fee:e.fee,mode:e.fee?(cash?'cash':mode):'free',created:new Date().toISOString(),status:e.fee?(cash?'pending':'creating'):'free'}
const held=[]
const release=async()=>{for(const rowId of held)await db.deleteRow({...activity,rowId})}
const already=await maybe(regs,id)
if(!already&&!sandbox){
 try{
 const targets=bundle?await Promise.all(e.includes.map(async k=>publicEvent(await get(events,k)))):[e]
 await reserveSeats(targets,bundle,email,id,held)
 if(bundle)check(parseEvent(await get(events,e.id)).revision===e.revision,'Pass changed. Reopen registration.',409)
 }catch(err){await release();throw err}
}
try{await create(regs,id,data)}catch(err){
await release()
if(err.code!==409)throw err
const r=await get(regs,id)
check(r.phone===phone&&r.fee===e.fee&&r.mode===mode&&r.status==='pending','Already registered or processing. Contact organisers for help.',409)
return send({id,reference:r.passcode||id,notes:paymentNotes(r),order:r.orderid,order_id:r.orderid,currency:'INR',key,amount:r.fee})}
if(!sandbox)for(const event of bundle?e.includes:[e.id]){
 const rowId='wl_'+digest(JSON.stringify([event,email]))
 if(await maybe(activity,rowId))await db.deleteRow({...activity,rowId}).catch(()=>{})
}
if(!e.fee||cash)return send({id,reference:data.passcode,cash:!!e.fee})
return await issueOrder(id,data,e.fee,async()=>{await db.deleteRow({...regs,rowId:id});await release()})}
// Recover missed browser callbacks using Razorpay's authenticated order API.
// This path is restricted to test records and never accepts a client payment status.
if(path==='/reconcile-test'){
 check(mode==='test','Unavailable',404)
 const id=text('id',36),order=text('order_id')
 const r=await maybe(regs,id)
 check(r?.email===participantEmail&&r.mode==='test'&&r.orderid===order&&/^order_\w+$/.test(order),'Unavailable',404)
 if(r.status==='pending'){
  await reconcileOrder(r)
  check(r.status==='paid','No confirmed test payment',409)
 }
 return send({status:r.status})
}
if(path==='/verify'){
const order=text('razorpay_order_id'),payment=text('razorpay_payment_id'),signature=text('razorpay_signature')
const r=await maybe(regs,text('id',36))
check(r&&r.email===participantEmail,'Registration unavailable',404)
check(Object.hasOwn(gateways,r.mode),'Gateway unavailable')
mode=r.mode
;({secret,razor}=gateways[mode])
check(enabled&&r.mode===mode&&r.orderid===order&&/^pay_\w+$/.test(payment)&&equal(mac(secret,r.orderid+'|'+payment),signature),'Cannot verify payment')
const record=await gateway(()=>readWithBackoff(()=>razor.payments.fetch(payment)))
check(record?.id===payment,'Payment not confirmed',409)
await capture(r,record)
return send({status:(await get(regs,r.id)).status})}
async function checkReports(id){
 const team=await list(events,[Query.equal('category',[7])])
 check(!team.some(e=>parseEvent(e).reportsTo===id),'Reassign this leader’s team members first.',409)
}
const auth=await authenticateStaff({
 path,body:b,admin,client,token:cookieValue('__Host-gyanith='),record,
 read:id=>maybe(activity,id),check,headers,send
})
if('response' in auth)return auth.response
const {user,role,roles,scope}=auth
const full=role==='admin'
const identity={role,roles,scope}
const auditFields={email:auth.email,role,action:path.slice(1,55)}
const audit=(kind,fields)=>record(kind,user.$id,auditSubject({...auditFields,...fields}))
// Never log a scanned credential, session, password, OTP or raw request body.
if(['/save','/delete','/save-pass'].includes(path)){
 if(typeof b.id==='string')auditFields.target=b.id.slice(0,36).replace(/[^a-z0-9._-]/gi,'')
 if(typeof b.title==='string')auditFields.title=b.title.replace(/[\u0000-\u001f]/g,' ').trim().slice(0,60)
 if(Number.isInteger(b.category))auditFields.category=b.category
 if(['draft','open','closed','archive'].includes(b.state))auditFields.state=b.state
}
async function historyPage(after){
 const kinds=[...securityKinds,'entry','cash','save','delete','refund_request','gateway_changed','gateway_request','order_review']
 const {rows}=await db.listRows({...activity,queries:[Query.equal('kind',kinds),Query.orderDesc('$createdAt'),Query.limit(100),...(after?[Query.cursorAfter(after)]:[])]})
 return {logs:rows.map(({kind,actor,subject,at})=>({kind,actor,subject:expandAudit(subject),at,severity:severity(kind)})),
   logNext:rows.length===100?rows.at(-1).$id:null}
}
async function pageRows(){
 const cursor=b.after?text('after',36):''
 const page=await db.listRows({...regs,queries:[Query.orderDesc('$createdAt'),Query.limit(100),...(cursor?[Query.cursorAfter(cursor)]:[])]})
 let rows=page.rows.map(clean)
 const next=rows.length===100?rows.at(-1).id:null
 if(!rows.length)return {rows,next}
 if(role!=='registration'){
  const due=rows.filter(r=>r.status==='pending'&&r.orderid)
  if(path==='/dashboard'&&due.length){
   const start=(Math.floor(Date.now()/30000)*3)%due.length
   await recoverOrders([...due.slice(start),...due.slice(0,start)])
   // Capturing one combined order changes its linked registrations too.
   const captured=new Set(due.filter(r=>r.status==='paid').map(r=>'group_'+r.id))
   for(const row of rows)if(captured.has(row.orderid)&&row.status==='creating')row.status='paid'
  }
  const ids=[...new Set(rows.map(r=>r.orderid?.startsWith('group_')?r.orderid.slice(6):r.id))]
  const ledger=await list(activity,[Query.equal('kind',ledgerKinds),Query.equal('actor',ids)])
  rows=ledgerRows(rows,ledger)
 }
 if(full){
  const ids=rows.map(r=>r.id)
  const [entries,groups]=await Promise.all([
   list(activity,[Query.equal('kind',['entry']),Query.equal('subject',ids)]),
   list(activity,[Query.equal('kind',['team']),Query.equal('actor',ids)])
  ])
  const admitted=new Map(entries.map(x=>[x.subject,x.at])),teams=new Map(groups.map(t=>[t.actor,t.subject]))
  rows=rows.map(r=>({...r,team:teams.get(r.id)||'',entered:admitted.get(r.id)||''}))
 }
 return {rows,next}
}
async function handleDesk(){
 if(path==='/dashboard'&&b.after)auditFields.page='continuation'
 if(path==='/save'&&Number.isSafeInteger(b.fee))auditFields.paise=b.fee
 if(path==='/save-pass'&&Number.isSafeInteger(b.fee))auditFields.paise=b.fee
 if(full&&path==='/staff-access'){
  const email=text('email',254).toLowerCase()
  const grant=changeGrant(email,b.roles,check)
  const id=grantId(email),previous=await maybe(activity,id)
  check(!previous||previous.kind==='staff_grant','Access conflict',409)
  const data={kind:'staff_grant',actor:user.$id,at:stamp(),subject:encodeGrant(grant)}
  await (previous?put:create)(activity,id,data)
  await audit('access_change',{target:email,before:staffGrant(previous)?.roles||[],after:grant.roles})
  return send({ok:true})
 }
 if(full&&path==='/display-mode'){
  check(typeof b.enabled==='boolean','Choose on or off.')
  const old=await maybe(activity,'display_mode')
  const subject=b.enabled?'on':'off'
  await (old?put:create)(activity,'display_mode',{kind:'display',actor:user.$id,subject,at:stamp()})
  await audit('display_changed',{target:subject})
  return send({ok:true})
 }
 if(full&&path==='/history')return send(await historyPage(b.after?text('after',36):''))
 if(full&&path==='/export-log'){
  check(Number.isSafeInteger(b.count)&&b.count>=0)
  auditFields.rows=b.count
  return send({ok:true})
 }
 if(path==='/dashboard' && (role==='finance'||role==='registration')){
  const {rows,next}=await pageRows()
  return send({...identity,next,deskRows:rows.map(row=>deskRow(row,role)),events:[],rows:[],logs:[],mode:cash?'cash':checkout})
 }
if(scope?.length){
 if(path==='/save'){
 if(b.id)check(typeof b.id==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,35}$/.test(b.id),'Invalid content reference')
 check(scope.includes(b.category),'Category outside your committee.',403)
 if(b.id)check(scope.includes((await get(events,text('id',36))).category),'Event outside your committee.',403)
 }
}
if(path==='/lookup'||path==='/admit'||path==='/collect'){
let id=text('id',32)
check(/^[a-f0-9]{32}$/.test(id),'Invalid reference')
let r=await maybe(regs,id)
if(path!=='/collect'){
if(!r)r=await find(regs,'passcode',id)
check(r&&(!r.passcode||r.passcode===id),'Pass not found',404)
id=r.id
}
check(r,'Registration not found',404)
auditFields.target=id
auditFields.event=r.event
if(path==='/collect')auditFields.paise=r.fee
const valid=active(r)
if(isPass(r.event)&&path!=='/collect'){
 const access=await privileges(r)
 if(path==='/lookup')return send({name:r.name,title:r.title,college:r.college,valid,access,entered:access.every(e=>e.entered)})
 check(valid,'Registration is not confirmed',409)
 const target=access.find(e=>e.id===b.event)
 check(target&&target.available,'Select an included event that is available.',403)
 auditFields.event=target.id
 check(!target.entered,'Already checked in for this event.',409)
 await record('entry',user.$id,id,passEntry(target.id,r.email))
 return send({ok:true,title:target.title})
}
if(path==='/lookup')return send({name:r.name,title:r.title,college:r.college,valid,entered:(await list(activity,[Query.equal('subject',[id])])).some(x=>x.kind==='entry')})
if(path==='/admit'){
check(valid,'Registration is not confirmed',409)
if(b.event)check(b.event===r.event,'Wrong event for this QR.',403)
await record('entry',user.$id,id,'in_'+id)
return send({ok:true})}
check((full||role==='finance')&&cash&&r.mode==='cash'&&r.status==='pending'&&r.fee===b.fee,'Cash collection unavailable',403)
const receipt=await db.getRow({...activity,rowId:'cs_'+id}).catch(e=>{if(e.code!==404)throw e})
if(!receipt)await record('cash',user.$id,id,'cs_'+id)
await put(regs,id,{status:'paid',payment:'cash_'+id})
return send({ok:true})}
if(role==='gate'||role==='boarding'){check(path==='/dashboard','Admin access required',403);return send({...identity,gate:true,events:[],rows:[],mode:'off',logs:[]})}
if(path==='/gateway'){
 check(full,'Admin access required',403)
 const subject=text('mode',4)
 auditFields.target=subject
 check(subject==='off'||Object.hasOwn(gateways,subject),'This mode needs matching configured Razorpay credentials.')
 const data={kind:'gateway',actor:user.$id,subject,at:new Date().toISOString()}
 await record('gateway_request',user.$id,checkout+' to '+subject)
 await (setting?put:create)(activity,'gateway_mode',data)
 await record('gateway_changed',user.$id,checkout+' to '+subject)
 return send({ok:true})
}
if(['/save','/delete'].includes(path))check(!displayRecord(b.id,false),'Sample listings are managed by the public switch.',403)
if(['/save-pass','/save'].includes(path)&&b.state==='open'&&b.fee)check(b.fee>=100,'Choose Free or enter at least ₹1.')
if(path==='/save-pass'){
 const slot=text('slot',1);check(/^[123]$/.test(slot),'Choose one of three passes.')
 const id='festival_pass_'+slot
 auditFields.target=id
 const prev=await maybe(events,id)
 const old=prev&&parseEvent(prev)
 check(!prev||prev.category===14,'Pass ID conflict',409)
 check(['open','closed','draft'].includes(b.state)&&Number.isInteger(b.fee)&&b.fee>=0&&b.fee<=10000000,'Check fee and status.')
 check(Array.isArray(b.includes)&&b.includes.length>0&&b.includes.length<=24&&b.includes.every(k=>typeof k==='string'&&/^[a-zA-Z0-9._-]{1,36}$/.test(k)),'Choose 1 to 24 events.')
 const includes=[...new Set(b.includes)].sort()
 const title=text('title'),details=text('details',1200)
 check(!details.includes('\n@gy:'),'Remove the reserved metadata marker.')
 if(b.state==='open')check(!b.fee||checkout!=='off'||cash,'Payments are disabled. Save a draft or enable payments first.')
 if(old&&JSON.stringify(includes)!==JSON.stringify(old.includes)){
 check(old.state!=='open','Close the pass before changing included events.',409)
 check(!await find(regs,'event',id),'Included events are locked after the first registration.',409)
 }
 for(const k of includes){
 const item=await maybe(events,k)
 check(item&&!item.display&&item.category<4&&item.state!=='archive','Only current events can be included.')
 if(b.state==='open')check(!retiredListing(item)&&publicEvent(item).state==='open','Open each selected event before selling passes.')
 }
 const data={category:14,title,details:details+'\n@gy:'+JSON.stringify({includes,revision:randomBytes(8).toString('hex')}),venue:'',schedule:'',fee:b.fee,state:b.state}
 if(prev)await put(events,id,data)
 else await create(events,id,data)
 await record('save',user.$id,id)
}else if(path==='/save'){
check(!b.id||!isPass(b.id),'Use the Passes tab.')
if(b.id)check(typeof b.id==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,35}$/.test(b.id),'Invalid content reference')

check(Number.isInteger(b.category)&&b.category>=0&&b.category<=13&&![4,5,10].includes(b.category)&&Number.isSafeInteger(b.fee)&&b.fee>=0&&b.fee<=10000000&&['archive','closed','open','draft'].includes(b.state))
let data={category:b.category,title:text('title'),details:b.category===7&&b.details==null?'':text('details',5000,b.category!==7),venue:text('venue',180,false),schedule:text('schedule',120,false),fee:b.fee,state:b.state}
check(!data.details.includes('\n@gy:'),'Remove the reserved metadata marker.')
const metadata={}
if(b.position!=null&&b.position!==''){
 check(Number.isInteger(b.position)&&b.position>=0&&b.position<=9999,'Display order must be 0–9999.')
 metadata.position=b.position
}
for(const k of ['start','end','deadline','reveal']){
 if(b[k]){const v=text(k,32);check(/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(v)&&Number.isFinite(Date.parse(v+'+05:30')),'Check time');metadata[k]=v+'+05:30'}
}
if(metadata.end)check(metadata.start&&metadata.start<metadata.end,'End must be after start.')
if(b.category===13){
const pin=data.venue.match(/\[pin:(\d{1,4}),(\d{1,4})\]$/)
check(pin&&+pin[1]<=1600&&+pin[2]<=1200,'Place the landmark inside the campus map.')
}
if(b.category===11)check(metadata.start&&metadata.end,'Choose festival start and end.')
if(b.category===3&&metadata.reveal)check(!b.schedule?.includes(b.title),'Remove the name from the schedule before a secret reveal.')
if(metadata.start&&b.category<4)data.schedule=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'short'}).format(new Date(metadata.start))
if(b.limit){check(Number.isInteger(b.limit)&&b.limit>0&&b.limit<=100000);metadata.limit=b.limit}
if(b.photo){const photo=text('photo',1000);check(/^https:\/\//i.test(photo),'Use an HTTPS image');metadata.photo=photo}
if(b.link){const url=text('link',500);check(/^https:\/\//i.test(url),'Use an HTTPS link');metadata.link=url}
if(b.category<=2){
 if(b.earlyFee||b.earlyUntil){
  check(Number.isSafeInteger(b.earlyFee)&&b.earlyFee>=100&&b.earlyFee<data.fee,'Early bird price must be at least ₹1 and below the regular price.')
  const until=text('earlyUntil',32)
  check(/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(until)&&Number.isFinite(Date.parse(until+'+05:30')),'Check the early bird end time.')
  metadata.earlyFee=b.earlyFee
  metadata.earlyUntil=until+'+05:30'
  check(!metadata.deadline||metadata.earlyUntil<=metadata.deadline,'Early bird must end by the registration deadline.')
 }
 if(b.department)metadata.department=text('department',60)
 if(b.rulebook){const url=text('rulebook',400);check(/^https:\/\//i.test(url),'Use an HTTPS rulebook URL');metadata.rulebook=url}
 if(b.format){check(['Solo','Team'].includes(b.format));metadata.format=b.format}
 for(const key of ['faq','rules'])if(b[key])metadata[key]=text(key,900,false)
}
if(b.category<=2&&b.prize?.trim())metadata.prize=text('prize',40)
if(b.tier)metadata.tier=text('tier',60)
if(b.category===7){
 if(b.level){
  check(['Coordinator','Head','Subhead','Member'].includes(b.level),'Choose a team level.')
  metadata.level=b.level
 }
 if(b.reportsTo){
  const lead=text('reportsTo',36)
  const row=await maybe(events,lead)
  const senior=row&&parseEvent(row)
  const rank=['Coordinator','Head','Subhead','Member']
  check(senior?.category===7&&lead!==b.id&&senior.level&&metadata.level&&rank.indexOf(senior.level)<rank.indexOf(metadata.level)&&
    (senior.tier||'').toLowerCase()===(metadata.tier||'').toLowerCase(),'Choose a more senior member of the same department.')
  metadata.reportsTo=lead
 }
 for(const key of ['publicEmail','teamEmail']){
  if(!b[key])continue
  const email=text(key,160).trim()
  check(/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email),'Check the public email address')
  metadata[key]=email
 }
 if(b.linkedin){
 const handle=text('linkedin',250).trim().replace(/^https:\/\/(?:[a-z]{2}\.|www\.)?linkedin\.com\/in\//i,'').split(/[?#]/)[0].replace(/\/$/,'')
 check(/^[a-z0-9_-]{1,100}$/i.test(handle),'Enter a LinkedIn username or profile URL')
 metadata.linkedin=handle
 }
 if(b.role)metadata.role=text('role',80,false)
 if(b.message)metadata.message=text('message',160,false)
 for(const [k,pattern] of [['github',/^[a-z0-9-]{1,39}$/i],['instagram',/^[a-z0-9._]{1,30}$/i],['phone',/^\+?[0-9]{7,15}$/]]){
  if(!b[k])continue
  let value=text(k,k==='phone'?60:250).trim()
  if(k!=='phone'){
   const root=k==='instagram'?/^(?:https?:\/\/)?(?:www\.)?instagram\.com\//i:/^(?:https?:\/\/)?(?:www\.)?github\.com\//i
   value=value.replace(root,'').split(/[?#]/)[0].replace(/\/$/,'').replace(/^@/,'')
  }
  check(pattern.test(value),'Check '+k+' (use a handle or phone with country code)')
  metadata[k]=value
 }
}
if(b.category>=4){data.state=b.state==='draft'?'draft':'closed';data.fee=0}
if(b.id){
 const old=parseEvent(await get(events,text('id',36)));check(old.state!=='media'&&catalogueCategories.includes(old.category))
 if(old.category===7&&(b.category!==7||old.level!==metadata.level||old.tier!==metadata.tier))await checkReports(old.id)
 if(old.asset&&!b.clear&&!b.photo){metadata.asset=old.asset;metadata.parts=old.parts;metadata.thumbnail=old.thumbnail}
 if(old.category!==b.category||['archive','draft'].includes(b.state)){
 for(const p of await list(events,[Query.equal('category',[14])]))check(!parseEvent(p).includes.includes(old.id),'This event belongs to a pass. Close it instead.',409)
}
if(old.category!==b.category)check(!await find(regs,'event',old.id),'Registered events cannot change category.')
}
if(req.upload||b.image){
 const bytes=req.upload||Buffer.from(text('image',77000),'base64')
 delete metadata.photo
 delete metadata.parts
 check(data.details.length+JSON.stringify(metadata).length<4900,'Shorten the description before uploading.')
 Object.assign(metadata,await storePhoto(admin,bytes,b.category===7))
}
if(Object.keys(metadata).length)data.details+='\n@gy:'+JSON.stringify(metadata)
check(data.details.length<=5000,'Shorten the description to leave room for settings.')
if(b.id)await put(events,text('id',36),data)
else {b.id=ID.unique();await create(events,b.id,data)}
auditFields.target=b.id
await record('save',user.$id,b.id)
}else if(path==='/delete'){
let id=text('id',36)
check(/^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,35}$/.test(id),'Invalid content reference')
const deleted=await get(events,id)
check(catalogueCategories.includes(deleted.category),'Only programme entries can be deleted.')
if(deleted.category===7)await checkReports(id)
auditFields.title=deleted.title.slice(0,60)
check(!isPass(id),'Manage festival passes in Passes.')
for(const p of await list(events,[Query.equal('category',[14])]))check(!parseEvent(p).includes.includes(id),'Remove this event from its pass first.',409)
check(!await find(regs,'event',id),'Close or hide events with registrations.')
await db.deleteRow({...events,rowId:id})
await record('delete',user.$id,id)
}else check(path==='/dashboard')
if(!full){
 const entries=await list(events,[Query.equal('category',scope),Query.equal('state',['open','closed','draft','archive'])])
 return send({...identity,mode:'off',events:entries.filter(e=>scope.includes(e.category)).map(parseEvent).sort((a,b)=>(a.position??10000)-(b.position??10000)),rows:[],logs:[]})
}
if(path==='/dashboard'&&b.after)return send({...identity,...await pageRows()})
const [entries,page,history,staff,waiting]=await Promise.all([
 list(events,[Query.equal('category',catalogueCategories),Query.equal('state',['open','draft','closed','archive']),Query.orderDesc('$createdAt')]),
 pageRows(),historyPage(),list(activity,[Query.equal('kind',['staff_grant'])]),
 list(activity,[Query.equal('kind',['wait']),Query.orderAsc('$createdAt')])
])
const queue=waiting.map(x=>({event:x.subject,at:x.at,code:x.id.slice(-8)}))
const grants=staff.map(staffGrant).filter(Boolean).map(({email,roles})=>({email,roles}))
return send({...identity,...page,...history,display,grants,queue,events:entries.map(parseEvent).sort((a,b)=>(a.position??10000)-(b.position??10000)),configured:Object.keys(gateways),mode:cash?'cash':checkout})
}
if(!['/dashboard','/history','/lookup'].includes(path))await audit('staff_request',{})
try{
 const result=await handleDesk()
 await audit('staff_action',{})
 return result
}catch(err){
 await audit('staff_error',{status:err.code||500}).catch(()=>error('Staff audit unavailable'))
 throw err
}
}catch(e){
if(!e.msg)error('Request failed '+(e.type||'unknown'))
return send({error:e.msg||'Request failed. Please retry.'},e.msg?e.code:500)}
}




