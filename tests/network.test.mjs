import test from 'node:test'
import assert from 'node:assert/strict'
import {BoundedClient,readWithBackoff} from '../server/network.mjs'

test('Appwrite requests carry an abort deadline',()=>{
 const req=new BoundedClient().prepareRequest('GET',new URL('https://example.invalid'),{},{})
 assert.ok(req.options.signal instanceof AbortSignal)
})
test('transient reads stop after three attempts and invalid requests never retry',async()=>{
 for(const [code,expected] of [[503,3],[400,1],[401,1],[403,1]]){
  let count=0
  await assert.rejects(readWithBackoff(async()=>{count++;throw Object.assign(new Error('test'),{code})}))
  assert.equal(count,expected)
 }
})
test('ambiguous Appwrite writes are never automatically retried',async()=>{
 const client=new BoundedClient()
 let n=0
 client.prepareRequest=()=>{ n++;throw Object.assign(new Error('offline'),{code:503}) }
 await assert.rejects(client.call('POST',new URL('https://example.invalid')))
 assert.equal(n,1)
})
