/* Reversible byte planes. The header and all 32-bit patterns are preserved. */
export function transform(buffer,train,encode=false){
 const view=new DataView(buffer), bytes=new Uint8Array(buffer)
 const header=view.getUint32(0,true)
 let at=4+header
 function block(n,stride){
  const values=new Uint32Array(buffer,at,n*stride)
  const planes=new Uint8Array(n*stride*4)
  if(!encode)planes.set(bytes.subarray(at,at+planes.length))
  for(let lane=0;lane<stride;lane++){
   let prev=0
   for(let i=0,k=lane;i<n;i++,k+=stride){
    const j=lane*4*n+i
    if(encode){
     const v=values[k],d=v-prev
     planes[j]=d;planes[j+n]=d>>>8;planes[j+2*n]=d>>>16;planes[j+3*n]=d>>>24
     prev=v
    }else{
     const d=planes[j]|planes[j+n]<<8|planes[j+2*n]<<16|planes[j+3*n]<<24
     prev=values[k]=(prev+d)>>>0
    }
   }
  }
  if(encode)bytes.set(planes,at)
  at+=planes.length
 }
 if(train){
  for(let k=0;k<2;k++){
   const n=view.getUint32(at,true),count=view.getUint32(at+4,true)
   at+=8;block(n,7);block(count,1)
  }
 }else{
  const meta=JSON.parse(new TextDecoder().decode(bytes.subarray(4,at)))
  for(const [,n,count] of meta){block(n,4);block(count,1)}
 }
 if(at!==buffer.byteLength)throw Error('Unexpected model length')
 return buffer
}

export async function model(name){
 const response=await fetch('/'+name+'.planes.gz?v=fast28',name==='carriage'&&AbortSignal.timeout?{signal:AbortSignal.timeout(20000)}:{})
 if(!response.ok)throw Error('Model unavailable: '+name)
 const raw=await response.arrayBuffer()
 const data=new Uint8Array(raw)[0]===31?await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():raw
 const start=performance.now()
 const unpacked=transform(data,name==='carriage')
 performance.measure('Gyanith decode '+name,{start})
 return unpacked
}
