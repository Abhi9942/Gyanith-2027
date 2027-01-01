// Read-only unless explicitly run with --apply using an administrative setup key.
// The deployed site does not need permission to change buckets or schema.
import {Client,Storage,TablesDB} from 'node-appwrite'
import {bucketId} from '../server/media.mjs'
const env=process.env,apply=process.argv.includes('--apply')
for(const key of ['APPWRITE_FUNCTION_API_ENDPOINT','APPWRITE_FUNCTION_PROJECT_ID','APPWRITE_API_KEY'])
 if(!env[key])throw Error('Missing '+key)
const client=new Client().setEndpoint(env.APPWRITE_FUNCTION_API_ENDPOINT)
 .setProject(env.APPWRITE_FUNCTION_PROJECT_ID).setKey(env.APPWRITE_API_KEY)
const db=new TablesDB(client),storage=new Storage(client)
const databaseId='gyanith'
console.log('Checking project',env.APPWRITE_FUNCTION_PROJECT_ID,apply?'with setup enabled':'read only')
for(const tableId of ['activity','events','registrations','participants']){
 const table=await db.getTable({databaseId,tableId})
 if(table.$permissions?.length)throw Error('Review client permissions on '+tableId+' before deployment. Keep server data private.')
}
let ready=true
for(const [key,size] of [['subject',255],['kind',24],['actor',36]]){
 const params={databaseId,tableId:'activity',key}
 const c=await db.getColumn(params)
 if(c.status!=='available')throw Error(key+' is '+c.status+' — wait for it to become available.')
 if(typeof c.size!=='number'){
  if(/text/.test(c.type))continue
  throw Error('Check capacity of activity.'+key+' manually.')
 }
 if(c.size>=size)continue
 console.log('Needs capacity of',size,'for activity.'+key)
 ready=false
 if(apply){
  const change={...params,required:c.required,xdefault:c.default??null,size}
  if(c.type==='varchar')await db.updateVarcharColumn(change)
  else if(c.type==='string')await db.updateStringColumn(change)
  else throw Error('Check the type of activity.'+key+' before changing its size.')
 }
}
let bucket=await storage.getBucket({bucketId}).catch(e=>{if(e.code!==404)throw e})
if(!bucket&&apply)bucket=await storage.createBucket({bucketId,name:'Festival media',permissions:[],
 fileSecurity:false,enabled:true,allowedFileExtensions:['webp'],maximumFileSize:100_000_000})
if(!bucket){
 console.log('Missing private bucket',bucketId)
 ready=false
}else{
 if(bucket.$permissions?.length||bucket.fileSecurity||!bucket.enabled||
    bucket.maximumFileSize<100_000_000||
    (bucket.allowedFileExtensions?.length&&!bucket.allowedFileExtensions.includes('webp')))
  throw Error('Check bucket privacy, WebP support, enabled status and 100 MB file size limit.')
}
if(!ready){
 console.log(apply?'Recheck after Appwrite finishes schema changes.':'Review the listed changes before applying setup.')
 process.exitCode=1
}else console.log('Schema and private media bucket checks passed.')
