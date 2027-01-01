import {member} from '../public/roster.js'
import sharp from 'sharp'
import {staffFixture} from './staff-fixture.mjs'
import {ownerEmail} from '../server/staff.mjs'
import assert from 'node:assert/strict'
import {TablesDB,Account,Storage} from 'node-appwrite'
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
const profile={category:7,title:'Example',publicEmail:'a@example.org',teamEmail:'team@example.org',details:'Committee',tier:'Design',fee:0,schedule:'',venue:'',state:'closed',github:'test-name',instagram:'@test.name',phone:'+910000000000',message:'Hello'}
assert.equal((await call('/save',profile,cookie)).status,200)
const result=(await call('/api/events')).body.content.find(x=>x.title==='Example')
for(const key of ['publicEmail','teamEmail','github','instagram','phone','message'])assert.equal(result[key],profile[key].replace(/^@/,''))
assert.notEqual((await call('/save',{...profile,phone:'invalid'},cookie)).status,200)
assert.notEqual((await call('/save',{...profile,teamEmail:'invalid'},cookie)).status,200)


const files=new Map()
Storage.prototype.createFile=async({fileId,file,permissions})=>{
 assert.deepEqual(permissions,[])
 files.set(fileId,Buffer.from(await (await file.toFile()).arrayBuffer()))
}
const image=(await sharp('public/sample-team.webp').resize(80).webp().toBuffer()).toString('base64')
const full={...profile,title:'Team fixture',role:'Design lead',linkedin:'https://www.linkedin.com/in/example-name/',link:'https://example.org/',image,message:'Find me at the help desk.'}
delete full.details
assert.equal((await call('/save',full,cookie)).status,200)
const team=async title=>(await call('/api/events')).body.content.find(e=>e.title===title)
const saved=await team(full.title)
assert.ok(saved.asset)
assert.deepEqual(await sharp(files.get(saved.asset)).raw().toBuffer(),await sharp(Buffer.from(image,'base64')).raw().toBuffer())
assert.equal(saved.role,full.role)
const badge=member(saved,saved.tier)
assert.equal(badge.image,'/images/'+saved.id+'?v='+saved.asset)
assert.equal(badge.bio,full.message)
assert.deepEqual(badge.links.map(x=>x.href),[
 'https://www.linkedin.com/in/example-name','https://www.instagram.com/test.name',
 'https://github.com/test-name','https://example.org/','mailto:a@example.org','tel:+910000000000'
])
const legacy=member({title:'Member',tier:'Design',details:'Private description',photo:'https://example.org/a.webp'},'Design')
assert.equal(legacy.role,'Design')
assert.equal(legacy.bio,undefined)
assert.equal(legacy.image,'https://example.org/a.webp')
assert.deepEqual(legacy.links,[])
assert.ok(!JSON.stringify(legacy).includes('Private description'))
assert.notEqual((await call('/save',{...profile,role:'x'.repeat(81)},cookie)).status,200)
assert.notEqual((await call('/save',{...profile,category:6,details:''},cookie)).status,200)
assert.equal((await call('/save',{...profile,id:saved.id,title:full.title,details:'',message:'',role:'Updated'},cookie)).status,200)
const updated=await team(full.title)
assert.equal(updated.role,'Updated')
assert.equal(updated.asset,saved.asset)
assert.equal(member(updated,updated.tier).bio,undefined)

console.log('Public profile round trip passed')

const coordinator={...profile,title:'Coord',level:'Coordinator',position:2}
assert.equal((await call('/save',coordinator,cookie)).status,200)
const lead=await team('Coord')
const head={...profile,title:'Head',level:'Head',reportsTo:lead.id,position:1}
assert.equal((await call('/save',head,cookie)).status,200)
const person=await team('Head')
assert.equal(person.reportsTo,lead.id)
assert.equal((await call('/save',{...head,level:'Coordinator'},cookie)).status,400)
assert.equal((await call('/save',{...head,tier:'Other'},cookie)).status,400)
assert.equal((await call('/delete',{id:lead.id},cookie)).status,409)
assert.equal((await call('/save',{...head,position:-1},cookie)).status,400)
assert.equal((await call('/save',{...head,image:'invalid'},cookie)).status,400)
const {departments}=await import('../public/roster.js')
const group=departments([person,lead])[0]
assert.deepEqual(group.people.map(p=>p.title),['Coord','Head'])
assert.equal(group.people[1].leadName,'Coord')
const {renderPhoto}=await import('../server/media.mjs')
const source=await sharp('public/sample-team.webp').resize(1100).png().toBuffer()
const {master,display,thumb}=await renderPhoto(source,true)
for(const [file,width] of [[master,1100],[display,768],[thumb,320]]){
 const pixels=await sharp(source).resize({width,height:width,fit:'inside'}).raw().toBuffer()
 assert.deepEqual(await sharp(file).raw().toBuffer(),pixels)
}
console.log('Team hierarchy and lossless master, card and thumbnail pixels verified')
