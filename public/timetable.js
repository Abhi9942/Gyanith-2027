// Day boundaries are based on the organiser's festival start in India.
const categories=['Competitions','Workshops','Gaming','Pro Shows']
const accents=['#ff956c','#6ee4e4','#c3a1ff','#ff84af']
const fmt=(value,options)=>new Date(value).toLocaleString('en-IN',{...options,timeZone:'Asia/Kolkata'})
const dayOf=value=>Math.floor((Date.parse(value)+19800000)/86400000)
const clock=value=>fmt(value,{hour:'2-digit',minute:'2-digit',hour12:false})
const el=(tag,cls,text)=>{
 const e=document.createElement(tag);e.className=cls;if(text!=null)e.textContent=text;return e
}
export function timetable(){
 const host=document.querySelector('#nightSchedule')
 let selected=0,focus=0,days=[],base=0,preview=false,filter=-1
 const head=el('div','runHead'),tabs=el('nav','dateStrip'),list=el('div','programmeRows')
 tabs.setAttribute('aria-label','Festival days')
 const zone=el('span','zone')
 head.append(el('h2','','Schedule'),zone)
 const select=el('select','')
 select.setAttribute('aria-label','Filter schedule by category')
 for(const [i,c] of ['All events',...categories].entries())select.add(new Option(c,i-1))
 select.onchange=()=>{filter=Number(select.value);paint()}
 host.append(head,tabs,list)
 let signature=''
 function refresh(){
  const all=window.festivalProgramme?.()||[],config=window.cityDates?.()||{}
  const key=JSON.stringify([all,config])
  if(key===signature)return
  signature=key;preview=config.preview
  const dates=all.filter(e=>Number.isFinite(Date.parse(e.start))).map(e=>dayOf(e.start))
  base=preview?dayOf('2027-03-12T10:00:00+05:30'):Number.isFinite(Date.parse(config.start))?dayOf(config.start):dates.length?Math.min(...dates):null
  days=[[],[],[],[]]
  for(const e of all){
   const day=dayOf(e.start)-base
   days[day>=0&&day<=2?day:3].push(e)
  }
  days.forEach(d=>d.sort((a,b)=>Date.parse(a.start)-Date.parse(b.start)||a.title.localeCompare(b.title)))
  if(!days[selected]?.length)selected=Math.max(0,days.findIndex(d=>d.length))
  zone.textContent=(preview?'Sample programme   ·   ':'')+'All times in IST'
  tabs.replaceChildren()
  days.forEach((d,i)=>{
   if(i===3&&!d.length)return
   const b=el('button','')
   b.append(el('b','',i===3?'Other times':'Day '+(i+1)))
   if(base!=null&&i<3)b.append(el('span','',fmt((base+i)*86400000,{day:'numeric',month:'short',weekday:'short'})))
   b.onclick=()=>{selected=i;paint()}
   tabs.append(b)
  })
  tabs.append(select);paint()
 }
 function paint(){
  tabs.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)))
  list.replaceChildren()
  const items=days[selected].filter(e=>filter<0||filter===e.category)
  if(!items.length){list.append(el('p','noTime',filter<0?'Times for this day will appear here once published.':'No matching events on this day.'));return}
  const labels=el('div','runLabels')
  for(const title of ['Time','Event','Venue','Category',''])labels.append(el('span','',title))
  list.append(labels)
  for(const e of items){
   const row=el('button','runRow'),start=el('time','',Number.isFinite(Date.parse(e.start))?clock(e.start):e.when?.split(' · ')[0]||'TBA')
   if(e.end&&Number.isFinite(Date.parse(e.end)))start.append(el('span','',' – '+clock(e.end)))
   row.style.setProperty('--stripe',accents[e.category])
   row.append(start,el('strong','',e.title),el('span','location',e.venue||'To be announced'),el('span','kind',categories[e.category]),el('i','','+'))
   const fold=el('div','runMore'),open=el('a','timeBrief',e.category===3?'View lineup ↗':'View event details ↗')
   if(e.category===3)open.href='/lineup';else open.href='/'+['competitions','workshops','gaming'][e.category]+'/'+encodeURIComponent(e.id)
   fold.append(el('p','',e.details||'See the event brief for entry information.'),open)
   row.setAttribute('aria-expanded','false');fold.hidden=true
   row.onclick=()=>{
    const expand=fold.hidden
    for(const r of list.querySelectorAll('[aria-expanded=true]')){r.setAttribute('aria-expanded','false');r.nextElementSibling.hidden=true}
    row.setAttribute('aria-expanded',String(expand));fold.hidden=!expand
   }
   list.append(row,fold)
  }
 }
 addEventListener('programme:update',()=>queueMicrotask(refresh));refresh()
}
