import {readFileSync,writeFileSync} from 'node:fs'
import QRCode from 'qrcode'
const file=f=>readFileSync(f,'utf8')
const js=file('public/login-0.js')
const part=(from,to)=>js.slice(js.indexOf(from),js.indexOf(to,js.indexOf(from)))
const css=(file('app/login/login.css')+file('app/login/tickets.css')).replace(/url\(['"]?\/([^'")]+)['"]?\)/g,(_,f)=>{
 if(!/woff2$|^ticket-grain.svg$/.test(f))return 'none'
 return 'url(data:'+(f.endsWith('svg')?'image/svg+xml':'font/woff2')+';base64,'+readFileSync('public/'+f).toString('base64')+')'
})
const qr=await QRCode.toDataURL('PREVIEW-ONLY-NOT-FOR-ENTRY',{scale:9})
writeFileSync('../Gyanith-tickets.html',`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Gyanith 2027 · Booking preview</title><style>${css}
main{max-width:810px}nav{display:flex;flex-wrap:wrap;gap:8px;margin-block:20px}#cards{margin-block:24px}#app .filters{margin-bottom:12px}
.receipt:before{content:'DEMO · NO PAYMENT';font:600 10px monospace;color:#666;display:block;margin-bottom:8px}#toast{pointer-events:none}
</style><main id="app"><small>GYANITH 2027 · PREVIEW ONLY · NO REAL PAYMENTS OR ADMISSION</small>
<nav><button class="btn primary" onclick="success()">Replay confirmation</button><button class="btn" onclick="failed()">Payment failure</button></nav>
<h2>Registrations</h2><div class="filters"><button class="mono" onclick="tab(14)">Passes</button><button class="mono" onclick="tab(0)">Competitions</button><button class="mono" onclick="tab(1)">Workshops</button></div><div class="stack" id="cards"></div></main><dialog id="modal" aria-labelledby="title"></dialog><div id="toast"></div><script>
const $=id=>document.getElementById(id),modal=$('modal'),user={name:'Asha Kumar'},qr='${qr}'
${part('const paths=', 'const $=elById')}
${part('const categories=',"const signin=$('signin')")}
${part('function renderCards()', 'function eventsLink(')}
${part('function celebrate()', 'async function finish(')}
const item={id:'DEMO-ENTRY-27',bookingId:'DEMO-BOOKING-27',mode:'live',category:14,status:'paid',qr,name:user.name,title:'Maker Pass',fee:35000,access:[{id:'demo',title:'Robotics Challenge',category:0,format:'Solo',schedule:'13 March 2027 · 10 AM IST',venue:'Science Block',available:true},{id:'demo2',title:'Build a Synth',category:1,format:'Solo',schedule:'14 March 2027 · 1 PM IST',venue:'Electronics lab',available:true}]}
let rows=[item],filter=14,timer
function tab(c){filter=c;$('cards').replaceChildren();document.querySelectorAll('.filters button').forEach((b,i)=>b.classList.toggle('on',[14,0,1][i]===c));renderCards()}
function action(k){if(k.startsWith('retry'))success();else toast(k==='refresh'?'Demo order pending':'Demo only · No requests sent')}
document.addEventListener('click',e=>{if(e.target.closest('[data-act=close]'))modal.close()})
function success(){rows=[item];tab(14);receipt({id:item.bookingId,payment:'pay_demo27',total:item.fee,titles:[item.title]})}
function failed(){rows=[{...item,status:'pending',resumable:true,qr:null}];tab(14);toast('Payment failed. Check your order before retrying.')}
success()
</script></html>`)
