import assert from 'node:assert/strict'
import {readFileSync as read} from 'node:fs'
import {gunzipSync,brotliDecompressSync} from 'node:zlib'
import {transform} from '../public/geometry.js'
import {scripts} from '../scripts/delivery.mjs'
import sharp from 'sharp'
for(const name of ['afterhours','carriage']){
 const packed=read('public/'+name+'.planes.gz')
 const bytes=Uint8Array.from(gunzipSync(packed))
 const decoded=transform(bytes.buffer,name==='carriage')
 const repacked=transform(decoded.slice(0),name==='carriage',true)
 assert.deepEqual(Buffer.from(repacked),gunzipSync(packed))
 const {createHash}=await import('node:crypto')
 const hash=createHash('sha256').update(new Uint8Array(decoded)).digest('hex')
 assert.equal(hash,name==='afterhours'?'b391fc42d712b7a45c92fa6de62a65aeaa29005d8d8e01e8def1b8416619d68d':'953c35fbe9d6ab6f4c65b18044267ef506736c9cd1a10254b8e81781cd5452c1')
 console.log(name,packed.length,'verified')
}
for(const name of scripts){
 const file='public/fast28/'+name+'.js'
 assert.deepEqual(brotliDecompressSync(read(file+'.br')),read(file))
}
for(const name of ['stone','rain-normal'])for(const width of [768,1536]){
 const source=await sharp('public/'+name+'.jpg').resize({width,withoutEnlargement:true}).raw().toBuffer()
 const result=await sharp('public/'+name+'-'+width+'.webp').raw().toBuffer()
 assert.ok(source.equals(result),name+' '+width)
}
console.log('All script streams and rendered texture pixels verified')
