import {spawn} from 'node:child_process'
import {writeFileSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import assert from 'node:assert/strict'
const base=process.env.TEST_ORIGIN||'http://127.0.0.1:3283'
const redirect=await fetch(base+'/my',{redirect:'manual'})
assert.equal(redirect.status,307)
assert.equal(new URL(redirect.headers.get('location'),base).searchParams.get('view'),'registrations')
for(const p of ['shortlist','memories','results','live','live/alerts','lineup'])assert.equal((await fetch(base+'/'+p)).status,404,p)
const dir=mkdtempSync(tmpdir()+'/gyanith-test-')
console.log('Screenshots',dir)
const cp=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--disable-background-networking','--no-first-run','--user-data-dir='+dir,'--remote-debugging-port=0','about:blank'],{windowsHide:true})
const endpoint=await new Promise(resolve=>cp.stderr.on('data',b=>{const m=b.toString().match(/ws:\/\/127.0.0.1:(\d+)/);if(m)resolve('http://127.0.0.1:'+m[1])}))
const target=(await (await fetch(endpoint+'/json/list')).json()).find(t=>t.type==='page')
const ws=new WebSocket(target.webSocketDebuggerUrl)
await new Promise(ok=>ws.onopen=ok)
const jobs=new Map(),errors=[]
let id=0
ws.onmessage=ev=>{
 const m=JSON.parse(ev.data)
 if(m.id)jobs.get(m.id)?.(m)
 if(m.method==='Runtime.exceptionThrown'){const d=m.params.exceptionDetails;errors.push(d.exception?.description||d.text);console.log(errors.at(-1))}
}
function send(method,params={}){return new Promise((ok,no)=>{jobs.set(++id,m=>{jobs.delete(m.id);m.error?no(Error(m.error.message)):ok(m.result)});ws.send(JSON.stringify({id,method,params}))})}
async function run(expression){const r=await send('Runtime.evaluate',{expression,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception.description);return r.result.value}
const sleep=n=>new Promise(ok=>setTimeout(ok,n))
async function wait(expr){for(let i=0;i<100;i++){if(await run(expr))return;await sleep(100)}throw Error(expr+' '+await run('document.body.innerText.slice(0,500)'))}
async function snap(name){await sleep(480);writeFileSync(dir+'/'+name+'.png',Buffer.from((await send('Page.captureScreenshot')).data,'base64'))}
export {send,run,sleep,wait,snap,errors,base}
export function close(){ws.send(JSON.stringify({id:++id,method:'Browser.close'}));ws.close()}
