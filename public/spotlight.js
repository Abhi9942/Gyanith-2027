// One viewport pointer feeds adjacent cards as the light passes across a gap.
export function spotlight(){
 const reduced=matchMedia('(prefers-reduced-motion:reduce)')
 let frame=0,lit=[],x,y
 function clear(){
  cancelAnimationFrame(frame); frame=0
  for(const el of lit)el.removeAttribute('data-near')
  lit=[]
 }
 function draw(){
  frame=0
  const page=document.querySelector('#page:not([hidden])')
  const root=page?.querySelector('gy-directory')?.shadowRoot||page
  if(!root||reduced.matches)return clear()
  const next=[]
  for(const el of root.querySelectorAll('[data-spotlight]>.gyGlow')){
   const b=el.getBoundingClientRect()
   if(!b.width||x<b.left-220||x>b.right+220||y<b.top-220||y>b.bottom+220)continue
   next.push({el,x:x-b.left,y:y-b.top})
  }
  for(const el of lit)if(!next.some(n=>n.el===el))el.removeAttribute('data-near')
  lit=next.map(p=>{
   const s=p.el.style
   s.setProperty('--gx',p.x+'px');s.setProperty('--gy',p.y+'px')
   s.setProperty('--gh',String(220+200*x/innerWidth))
   p.el.toggleAttribute('data-near',true)
   return p.el
  })
 }
 function move(e){
  if(e.pointerType==='touch'||reduced.matches)return
  x=e.clientX;y=e.clientY
  if(!frame)frame=requestAnimationFrame(draw)
 }
 const events=new AbortController(),options={signal:events.signal,passive:true}
 window.addEventListener('pointermove',move,options)
 document.documentElement.addEventListener('pointerleave',clear,options)
 for(const type of ['scroll','blur','festival:navigate'])window.addEventListener(type,clear,options)
 return ()=>{events.abort();clear()}
}
