
window.gyFilms=[null,'/orbit.mp4','/lights.mp4']
window.startOrbit=function(v){
 if(!v)return
 v.dataset.poster='/art-bbb5ea21cf2a.webp'
 const control=v.parentElement.querySelector('button')
 v.muted=true
 const play=()=>{if(!v.getAttribute('src'))v.src=window.gyFilms[1];v.play().catch(()=>{})}
 let manual=false
 if(control){
 control.onclick=()=>{manual=!v.paused;if(manual)v.pause();else play()}
 v.onplay=()=>control.textContent='Ⅱ  Pause orbit'
 v.onpause=()=>control.textContent='▷  Play orbit'
 }
 const observer=new IntersectionObserver(entries=>{if(!v.isConnected){observer.disconnect();return}
 if(entries[0].isIntersecting&&!v.poster)v.poster=v.dataset.poster;if(!entries[0].isIntersecting)v.pause()
 else if(!manual&&!navigator.connection?.saveData&&!matchMedia('(prefers-reduced-motion: reduce)').matches)play()
 })
 observer.observe(v)
}
startOrbit(document.querySelector('#story video'))
