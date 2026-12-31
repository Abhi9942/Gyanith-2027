import assert from 'node:assert/strict'
const base=process.env.TEST_ORIGIN||'http://localhost:3000'
for(const path of ['/','/admin','/login','/privacy','/register.js','/scanner.js','/three-170.js','/sw.js','/manifest.webmanifest','/favicon.ico']){
 const response=await fetch(base+path)
 assert.equal(response.status,200,path)
 if(path==='/privacy')assert.match(response.headers.get('content-security-policy'),/script-src 'none'/)
 else if(!path.includes('.'))assert.match(response.headers.get('content-security-policy'),/nonce-/)
 await response.arrayBuffer()
}
const video=await fetch(base+'/orbit.mp4',{headers:{range:'bytes=0-99'}})
assert.equal(video.status,206)
assert.equal((await video.arrayBuffer()).byteLength,100)
for(const path of ['/login','/dashboard','/webhook']){
 const response=await fetch(base+path,{method:'POST',headers:{'content-type':'application/json',origin:'https://invalid.example'},body:'{}'})
 assert.equal(response.status,403,path)
 assert.equal((await response.json()).error,path==='/webhook'?'Bad signature':'Origin rejected')
}
console.log('Pages, CSP, assets, video ranges, origin and signature checks passed')
const catalogue=await fetch(base+'/api/events',{headers:{'x-appwrite-key':'untrusted'}})
assert.equal(catalogue.status,200)
assert.ok(Array.isArray((await catalogue.json()).events))
const challenge=await fetch(base+'/google-start',{method:'POST',headers:{origin:base,'content-type':'application/json'},body:'{}'})
assert.equal(challenge.status,200)
assert.ok((await challenge.json()).nonce)
assert.match(challenge.headers.get('set-cookie'),/HttpOnly/)
console.log('Public events and sign-in challenge passed')
