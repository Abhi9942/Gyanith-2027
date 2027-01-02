import assert from 'node:assert/strict'
import {send,run,wait,snap,sleep,errors,base,close} from './browser.mjs'

const resize=(width,height)=>send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<900})
const frame="document.querySelector('dialog[open] iframe')?.contentDocument"
try{
 await send('Page.enable')
 await send('Runtime.enable')
 await send('Emulation.setTouchEmulationEnabled',{enabled:true})
 await resize(390,844)
 await send('Page.navigate',{url:base+'/?preview=1'})
 await wait("!!document.querySelector('#portStops button[aria-label=\"Pro Shows\"]')")
 await run("document.querySelector('#skip')?.click()")
 await sleep(1200)
 await snap('phone-home')
 await run("document.querySelector('.phoneToggle').click()")
 await wait("!!document.querySelector('.phoneLinks').offsetHeight")
 await snap('phone-menu')
 await run("document.querySelector('.phoneToggle').click()")
 await run("document.querySelector('#portStops button[aria-label=\"Pro Shows\"]').click()")
 await wait(frame+"?.querySelector('#backPhoto')?.naturalWidth>0")
 await run(frame+".querySelector('#soundMotion').click()")
 await snap('phone-stage')
 const swipe=async(type,points)=>send('Input.dispatchTouchEvent',{type,touchPoints:points})
 await swipe('touchStart',[{x:300,y:390}])
 await swipe('touchMove',[{x:80,y:385}])
 await swipe('touchEnd',[])
 await wait(frame+".querySelector('#actName').textContent==='Afterglow' && "+frame+".querySelector('#backPhoto').naturalWidth>0")
 await snap('phone-second')
 for(const [w,h] of [[320,568],[375,667],[390,844],[430,932],[768,1024],[844,390],[1440,900]]){
  await resize(w,h)
  await sleep(330)
  const result=await run(`(()=>{
   const f=document.querySelector('dialog[open] iframe')
   const rect=id=>f.contentDocument.getElementById(id).getBoundingClientRect()
   return {w:document.documentElement.clientWidth,h:innerHeight,stage:[rect('rig').left,rect('rig').right],frame:[f.clientWidth,f.clientHeight],
    fits:rect('artist').top>=rect('mast').bottom && rect('actControls').bottom<=innerHeight,
    links:[...document.querySelectorAll('#festivalBar a')].filter(a=>a.offsetWidth).every(a=>a.getBoundingClientRect().right<=innerWidth)}
  })()`)
  console.log(result)
  assert.ok(result.stage[0]>=-1&&result.stage[1]<=w+1)
  assert.ok(result.fits&&result.links)
  assert.deepEqual(result.frame,[result.w,h])
 }
 await snap('pc-stage')
 await resize(390,844)
 await run(frame+".querySelector('[data-go=proshows]').click()")
 await wait("!!document.querySelector('.nightIndex .stageArt img')?.naturalWidth")
 await sleep(2000)
 await snap('phone-artists')
 await run("document.querySelectorAll('.nightSet summary')[1].click()")
 await wait("document.querySelector('.stageArt strong').textContent==='Afterglow' && document.querySelector('.stageArt img')?.naturalWidth>0")
 await sleep(450)
 await snap('phone-list-next')
 await run("document.querySelector('.phoneAbout').click()")
 await wait("location.pathname==='/about'")
 await sleep(1700)
 await snap('phone-about')
 assert.deepEqual(errors,[])
}finally{close()}
