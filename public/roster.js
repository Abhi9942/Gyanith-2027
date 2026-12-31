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
  id:e.id||'sample-'+e.sampleTile,name:e.title,role:e.role||department,team:'Gyanith 2027',
  bio:e.message?.trim()||undefined,links,
  image:e.asset&&e.id?'/images/'+encodeURIComponent(e.id)+'?v='+encodeURIComponent(e.asset):https(e.photo)
 }
}
