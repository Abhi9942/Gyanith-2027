import assert from 'node:assert/strict'
const base=process.env.TEST_ORIGIN||'http://127.0.0.1:3100'
for (const route of ['/','/events','/admin','/login','/privacy','/terms']) {
  const page=await fetch(base+route)
  assert.equal(page.status,200,route)
  if(['/terms','/privacy'].includes(route)){
    assert.match(page.headers.get('cache-control'),/public, max-age=300/)
    assert.match(page.headers.get('content-security-policy'),/script-src 'none'/)
    const html=await page.clone().text()
    assert.doesNotMatch(html,/<script/i)
    assert.match(html,/Gyanith 2027/)
  }else assert.match(page.headers.get('content-security-policy'),/nonce-/)
  assert.equal(page.headers.get('x-frame-options'),'DENY')
  assert.match(page.headers.get('strict-transport-security'),/max-age=/)
  const html=await page.text()
  if(route==='/admin'){
    assert.match(html,/id="codeHint"/)
    assert.match(html,/id="staffDesk"/)
    assert.match(html,/id="severity"/)
  }
}
console.log('Built pages and browser security headers passed')
