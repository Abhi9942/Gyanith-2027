// Independent layers with a translucent high bank and a nearer torn edge.
// The density and self-shadowing are ray marched by art-source/clouds.mjs.
export function cloudBank(parent){
 if(matchMedia('(max-width:800px), (pointer:coarse)').matches||parent.querySelector('.highCloud'))return
 for(let i=0;i<2;i++){
  const sheet=document.createElement('div'),s=i%2?1:-1
  sheet.className='monsoon '+(i<2?'highCloud':'lowCloud')
  sheet.setAttribute('aria-hidden','true')
  sheet.style.setProperty('--side',s)
  sheet.style.setProperty('--edge',s<0?'to right':'to left')
  sheet.style.setProperty('--bias',i%2?'74%':'18%')
  parent.prepend(sheet)
 }
}
