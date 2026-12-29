export function memories(root){
 const photos=[
  ['2017','/art-aa3c1fb72284.webp','The inaugural ceremony'],
  ['2019','/art-17af3f652be7.webp','Opening of Gyanith 2019'],
  ['2023','/gallery23.jpg','Festival highlights in Campus Connect'],
  ['2026','/gallery26.jpg','Opening ceremony in the press']
 ]
 const reel=document.createElement('aside')
 reel.id='afterReel';reel.setAttribute('aria-label','About Gyanith')
 reel.innerHTML='<div class="reelIntro"><small>AFTER HOURS &nbsp; / &nbsp; NIT PUDUCHERRY</small><h2>About Gyanith</h2><p>In 2017, three student festivals came together in Karaikal. A decade later, Gyanith still starts with a question shared across a workbench. What if we tried it this way?</p><p>At NIT Puducherry’s annual technical festival, teams race their prototypes, teach each other new skills and end the day together in front of the stage.</p><a href="/memories">Explore the archive ↗</a></div><div class="tapes"><div class="tapeTop"><span>● &nbsp; GYANITH &nbsp; / &nbsp; ARCHIVE</span><button type="button" aria-label="Pause photo strips">Ⅱ Pause</button></div></div>'
 const tapes=reel.lastChild
 for(let j=0;j<2;j++){
  const strip=document.createElement('div');strip.className='photoStrip'
  for(let n=0;n<8;n++){
   const [year,path,desc]=photos[(n+j*2)%4]
   const fig=document.createElement('figure'),img=document.createElement('img'),caption=document.createElement('figcaption')
   img.src=path;img.alt=desc;img.loading='lazy';caption.textContent=year
   if(n>=4||j)fig.setAttribute('aria-hidden','true')
   fig.append(img,caption);strip.append(fig)
  }
  tapes.append(strip)
 }
 let paused=matchMedia('(prefers-reduced-motion: reduce)').matches
 const button=reel.querySelector('button')
 function show(){
  reel.classList.toggle('paused',paused)
  button.textContent=paused?'▶ Play':'Ⅱ Pause'
  button.setAttribute('aria-label',(paused?'Play':'Pause')+' photo strips')
 }
 button.onclick=()=>{paused=!paused;show()};show();root.append(reel)
}
