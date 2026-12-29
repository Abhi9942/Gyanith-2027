import assert from 'node:assert/strict'
const base='http://127.0.0.1:3100'
for (const route of ['/','/events','/admin','/login','/privacy']) {
  const page=await fetch(base+route)
  assert.equal(page.status,200,route)
  assert.match(page.headers.get('content-security-policy'),/nonce-/)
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
