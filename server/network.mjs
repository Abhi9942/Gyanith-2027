import {Client} from 'node-appwrite'

// Only repeat safe reads. A timeout during a payment write has unknown outcome.
export async function readWithBackoff(read){
 for(let attempt=0;;attempt++){
  try{return await read()}
  catch(err){
   const status=err?.statusCode??err?.status??err?.code
   const transient=[408,429,500,502,503,504,'ECONNRESET','ETIMEDOUT','EAI_AGAIN'].includes(status)
   if(!transient||attempt>=2)throw err
   await new Promise(resolve=>setTimeout(resolve,150*2**attempt+Math.floor(Math.random()*50)))
  }
 }
}
export class BoundedClient extends Client{
 prepareRequest(...args){
  const request=super.prepareRequest(...args)
  request.options.signal=AbortSignal.timeout(5000)
  return request
 }
 call(method,...args){
  const run=()=>super.call(method,...args)
  return method==='GET'?readWithBackoff(run):run()
 }
}
