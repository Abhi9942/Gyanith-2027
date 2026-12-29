import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

test('festival header follows verified session changes, even before booking',async()=>{
 const label={textContent:'Register'}
 const link={querySelector:()=>label,removeAttribute(name){delete this[name]}}
 let session=true,update
 const document={
  querySelector:s=>s==='.registerLink'?link:null,querySelectorAll:()=>[],getElementById:()=>null,
  addEventListener(name,fn){if(name==='visibilitychange')update=fn}
 }
 const window={addEventListener(){},dispatchEvent(){}}
 runInNewContext(readFileSync(new URL('../public/register.js',import.meta.url),'utf8'),{
  document,window,URLSearchParams,Event,AbortSignal,location:{search:'',protocol:'https:'},
  MutationObserver:class{observe(){}takeRecords(){}},
  fetch:async()=>({ok:session,status:session?200:401,json:async()=>session?{registered:[],pending:[]}:{error:'Sign in'}})
 })
 await new Promise(resolve=>setImmediate(resolve))
 assert.equal(label.textContent,'My profile')
 session=false
 update()
 await new Promise(resolve=>setImmediate(resolve))
 assert.equal(label.textContent,'Register')
 assert.equal(link.title,undefined)
})
