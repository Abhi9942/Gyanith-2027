import assert from 'node:assert/strict'
import {TablesDB,Storage,Client} from 'node-appwrite'
Object.assign(process.env,{APPWRITE_FUNCTION_PROJECT_ID:'fixture',APPWRITE_FUNCTION_API_ENDPOINT:'https://example.invalid/v1',APPWRITE_API_KEY:'fixture'})
Client.prototype.call=()=>{throw Error('Network prohibited')}
const sizes={actor:36,kind:24,subject:64}
let bucket
TablesDB.prototype.getTable=async()=>({$permissions:[]})
TablesDB.prototype.getColumn=async({key})=>({type:'string',status:'available',size:sizes[key],required:true})
TablesDB.prototype.updateStringColumn=async({key,size})=>{sizes[key]=size}
Storage.prototype.getBucket=async()=>{if(!bucket)throw {code:404};return bucket}
Storage.prototype.createBucket=async params=>bucket={...params,$permissions:params.permissions}
await import('../scripts/operations-setup.mjs?dry')
assert.equal(process.exitCode,1)
assert.equal(sizes.subject,64)
assert.equal(bucket,undefined)
process.exitCode=0
process.argv.push('--apply')
await import('../scripts/operations-setup.mjs?prepare')
assert.equal(sizes.subject,768)
assert.deepEqual(bucket.$permissions,[])
process.exitCode=0
await import('../scripts/operations-setup.mjs?again')
assert.equal(process.exitCode,0)
bucket.$permissions=['public']
await assert.rejects(import('../scripts/operations-setup.mjs?unsafe'),/privacy/)
