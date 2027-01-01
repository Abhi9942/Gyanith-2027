import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {brotliCompressSync,constants} from 'node:zlib'
import {createRequire} from 'node:module'
import {scripts} from './delivery.mjs'
const {minify}=createRequire(import.meta.url)('next/dist/compiled/terser')
mkdirSync('public/fast28',{recursive:true})
let raw=0,min=0,br=0
for(const name of scripts){
 const src=readFileSync('public/'+name+'.js','utf8')
 const {code}=await minify(src,{module:/^(import |export )/m.test(src),compress:false,mangle:['three-170','scanner'].includes(name)?false:{toplevel:false},format:{comments:/@license|@preserve|^!/i}})
 const data=brotliCompressSync(code,{params:{[constants.BROTLI_PARAM_QUALITY]:11}})
 writeFileSync('public/fast28/'+name+'.js',code)
 writeFileSync('public/fast28/'+name+'.js.br',data)
 raw+=Buffer.byteLength(src);min+=Buffer.byteLength(code);br+=data.length
}
console.log('Public JS bytes',{raw,min,br})
