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
 const levels=['Coordinator','Head','Subhead','Member']
 const rank=p=>levels.includes(p.level)?levels.indexOf(p.level):4
 const position=p=>p.position??10000
 for(const dept of teams.values()){
  const records=dept.people
  const byId=new Map(records.filter(p=>p.id).map(p=>[p.id,p]))
  const ordered=[],seen=new Set()
  const children=new Map()
  for(const p of records){
   const lead=byId.get(p.reportsTo)
   const key=lead&&rank(lead)<rank(p)?lead:null
   if(!children.has(key))children.set(key,[])
   children.get(key).push(p)
  }
  function append(parent){
   const branch=children.get(parent)||[]
   branch.sort((a,b)=>rank(a)-rank(b)||position(a)-position(b))
   for(const p of branch){
    if(seen.has(p))continue
    seen.add(p)
    ordered.push(parent?{...p,leadName:parent.title}:p)
    append(p)
   }
  }
  append(null)
  dept.people=ordered
  dept.position=ordered.reduce((n,p)=>Math.min(n,position(p)),10000)
 }
 return [...teams.values()].sort((a,b)=>a.position-b.position||Number(leadership.test(b.name))-Number(leadership.test(a.name))||b.people.length-a.people.length||a.name.localeCompare(b.name))
}
const https=value=>/^https:\/\//i.test(value||'')?value:''
export function member(e,department){
 const links=[]
 const add=(label,href)=>{if(href)links.push({label,href})}
 if(e.linkedin)add('LinkedIn','https://www.linkedin.com/in/'+encodeURIComponent(e.linkedin))
 if(e.instagram)add('Instagram','https://www.instagram.com/'+encodeURIComponent(e.instagram))
 if(e.github)add('GitHub','https://github.com/'+encodeURIComponent(e.github))
 add('Website',https(e.link))
 if(e.publicEmail)add('Email','mailto:'+encodeURIComponent(e.publicEmail).replace('%40','@'))
 if(e.phone)add('Phone','tel:'+e.phone)
 return {
  id:e.id||'sample-'+e.sampleTile,name:e.title,role:[e.level,e.role].filter((v,i,a)=>v&&a.indexOf(v)===i).join(' · ')||department,team:'Gyanith 2027',
  bio:[e.leadName&&('Reports to '+e.leadName),e.message?.trim()].filter(Boolean).join(' · ')||undefined,links,
  image:e.asset&&e.id?'/images/'+encodeURIComponent(e.id)+'?v='+encodeURIComponent(e.asset):https(e.photo)
 }
}
