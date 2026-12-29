import {coast} from './coast.js?v=light19'
const escape=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const number=n=>String(n).padStart(2,'0')
const plural=(n,word)=>n+' '+word+(n===1?'':'s')
const leadership=/^(leadership|core|coordination|festival coordination|overall coordinators?|core team|executive committee)$/i

export function departments(people){
 const teams=new Map()
 for(const member of people){
  const name=member.tier?.trim()||'Organising team'
  const key=name.toLowerCase()
  if(!teams.has(key))teams.set(key,{name,people:[]})
  const dept=teams.get(key)
  dept.people.push(member)
  if(member.teamEmail&&!dept.email)dept.email=member.teamEmail
 }
 return [...teams.values()].sort((a,b)=>Number(leadership.test(b.name))-Number(leadership.test(a.name))||b.people.length-a.people.length||a.name.localeCompare(b.name))
}
const mail=address=>'mailto:'+encodeURIComponent(address).replace('%40','@')
const symbols={
 LinkedIn:'<path d="M5 9v11m5 0V9m0 5c0-7 9-7 9 0v6" stroke-width="3"/><circle cx="5" cy="4.5" r="1.8" fill="currentColor" stroke="none"/>',
 Instagram:'<rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/><circle cx="12" cy="12" r="4.4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor"/>',
 GitHub:'<path d="M9 21v-3c-4 1-4-2-6-2m12 5v-4l-1-1c6-.8 7-7 4.5-10l.2-3-4 1.5a11 11 0 0 0-5.5 0L5 3l.5 3C3 9 4 15 10 16l-1 1"/>',
 Website:'<path d="M4 20 20 4M6 4h14v14"/>',
 Email:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="m3 7 9 6 9-6"/>',
 Phone:'<path d="M6 3H3C1 13 11 23 21 21v-5l-5-2-2 2-6-6 2-2-2-5Z"/>'
}
const icon=name=>`<svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.8">${symbols[name]}</svg>`
function profile(e,index,preview){
 const name=escape(e.title),initials=escape(e.title.trim().split(/\s+/).slice(0,2).map(w=>w[0]).join(''))
 const src=e.asset?'/images/'+encodeURIComponent(e.id)+'?v='+encodeURIComponent(e.asset):/^https:\/\//i.test(e.photo)?e.photo:''
 const tile=preview&&e.sample?e.sampleTile:undefined
 const portrait=src?`<img loading="lazy" alt="${name}" referrerpolicy="no-referrer" src="${escape(src)}">`:
  Number.isInteger(tile)?`<img class="sample" alt="Sample portrait for ${name}" src="/sample-team.webp" style="left:-${tile%4*100}%;top:-${Math.floor(tile/4)*100}%">`:''
 const email=e.publicEmail||(preview?e.title.toLowerCase().replace(/[^a-z]/g,'')+'@example.org':'')
 const links=[
  ['LinkedIn',e.linkedin&&'https://www.linkedin.com/in/'+encodeURIComponent(e.linkedin)],
  ['Instagram',e.instagram&&'https://www.instagram.com/'+encodeURIComponent(e.instagram)],
  ['GitHub',e.github&&'https://github.com/'+encodeURIComponent(e.github)],
  ['Website',/^https:\/\//i.test(e.link)?e.link:'']
 ]
 const actions=links.map(([label,url])=>url?
  `<a href="${escape(url)}" aria-label="${label} for ${name}" title="${label}" target="_blank" rel="noopener noreferrer">${icon(label)}</a>`:
  preview&&label!=='Website'?`<span title="Sample ${label} icon" aria-hidden="true">${icon(label)}</span>`:'').join('')
 return `<article aria-label="${name}" style="--tint:${['#a3f0d0','#ffab9a','#d4bdff'][index%3]}">
 <div class="portrait"><b aria-hidden="true">${initials}</b>${portrait}</div>
 <div class="bio"><p>${escape(e.details||e.tier||'Organiser')}</p><h3>${name}</h3>
 ${email?`<a class="contact" href="${mail(email)}">${icon('Email')}${escape(email)}</a>`:''}
 ${e.phone?`<a class="contact" aria-label="Call ${name} at ${escape(e.phone)}" href="tel:${escape(e.phone)}">${icon('Phone')}${escape(e.phone)}</a>`:''}
 ${e.message?`<details><summary>Message</summary><p>${escape(e.message)}</p></details>`:''}
 </div>${actions?`<div class="social">${actions}</div>`:''}</article>`
}

if(typeof customElements!=='undefined'&&!customElements.get('gy-roster'))customElements.define('gy-roster',class extends HTMLElement{
 disconnectedCallback(){this.observer?.disconnect()}
})
export function mount(host,people,preview,ready){
 const root=host.shadowRoot||host.attachShadow({mode:'open'})
 const teams=departments(people)
 const filter=root.querySelector('input')?.value||''
 host.observer?.disconnect()
 root.innerHTML=`<link rel="stylesheet" href="/roster.css?v=light19">
 <div class="mast"><canvas aria-hidden="true"></canvas>
 <h1>Our team</h1></div>
 <div class="wrap">
 <div class="top">
 <div><small>Gyanith 2027 ${preview?' · Sample roster · AI portraits':''}</small><h2>Team directory</h2></div>
 <div class="stats"><div><b>${number(people.length)}</b>Members</div><div><b>${number(teams.length)}</b>Departments</div></div>
 </div>
 ${!teams.length?`<p class="empty">${ready?'The organising team will be announced here.':'Loading the team…'}</p>`:`
 <div class="layout">
 <aside><label>Find a member<input type="search" placeholder="Name, role or team" aria-label="Search members"></label>
 <nav aria-label="Jump to department">${teams.map((g,i)=>`<button data-dept="${i}">${escape(g.name)}<span>${number(g.people.length)}</span></button>`).join('')}</nav></aside>
 <div class="results"><div role="status"></div><div class="groups"></div></div></div>`}
 </div>`
 coast(root.querySelector('canvas'),4)
 if(!teams.length)return
 if(!host.errorHandler){
  root.addEventListener('error',event=>{if(event.target.tagName==='IMG')event.target.remove()},true)
  host.errorHandler=true
 }
 const input=root.querySelector('input'),buttons=Array.from(root.querySelectorAll('nav button'))
 const groups=root.querySelector('.groups')
 const reduced=matchMedia('(prefers-reduced-motion:reduce)')
 function mark(index){
  buttons.forEach((b,i)=>{
   if(i===index)b.setAttribute('aria-current','location')
   else b.removeAttribute('aria-current')
  })
  const b=buttons[index],nav=root.querySelector('nav')
  if(b&&nav.scrollWidth>nav.clientWidth)nav.scrollLeft+=b.getBoundingClientRect().left-nav.getBoundingClientRect().left-10
 }
 function render(){
  const q=input.value.trim().toLowerCase()
  let count=0
  groups.innerHTML=teams.map(({name,email,people},i)=>{
   const rows=people.filter(p=>[p.title,p.details,name].join(' ').toLowerCase().includes(q))
   buttons[i].hidden=rows.length===0
   buttons[i].lastElementChild.textContent=number(rows.length)
   if(!rows.length)return ''
   count+=rows.length
   return `<section data-index="${i}" aria-label="${escape(name)}" tabindex="-1">
   <div class="row"><h2>${escape(name)}</h2><small>${plural(rows.length,'member')}</small></div>
   ${email?`<a class="mail" href="${mail(email)}">${escape(email)} ↗</a>`:''}
   <div class="members">${rows.map((person,j)=>profile(person,i+j,preview)).join('')}</div></section>`
  }).join('')
  root.querySelector('[role=status]').textContent=q?(count?plural(count,'member')+' found':'No matches. Try another name or department.'):''
  host.observer?.disconnect()
  const sections=[...groups.querySelectorAll('section')]
  mark(Number(sections[0]?.dataset.index))
  host.observer=new IntersectionObserver(()=>{
   const visible=sections.find(section=>section.getBoundingClientRect().bottom>innerHeight*.26)
   if(visible)mark(Number(visible.dataset.index))
  },{rootMargin:'-23% 0px -54% 0px'})
  sections.forEach(s=>host.observer.observe(s))
 }
 buttons.forEach((button,i)=>button.onclick=()=>{
  const target=groups.querySelector('[data-index="'+i+'"]')
  if(!target)return
  target.focus({preventScroll:true})
  target.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'})
  mark(i)
 })
 input.oninput=()=>{
  render()
  const results=root.querySelector('.results')
  if(results.getBoundingClientRect().top<0)results.scrollIntoView({behavior:'instant'})
 }
 input.value=filter
 render()
}
