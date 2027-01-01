import {watchGlass} from "./glass"
import * as React from "react"
import {createRoot, type Root} from "react-dom/client"
import {departments, member} from "../public/roster.js"
import TeamLanyardRail, {type LanyardMember} from "../components/ui/team-lanyard-rail"

type Person = {
  id: string, title: string, role?: string, tier?: string, teamEmail?: string,
  sampleTile?: number, sample?: boolean, thumbnail?: boolean
}
export type Roster = { people: Person[], preview: boolean, ready: boolean }
type Group = {name: string, email?: string, people: Person[]}
export function renderDirectory(host: HTMLElement, props: Roster, root?: Root) {
  const shadow = host.shadowRoot || host.attachShadow({mode:"open"})
  if (!root) {
    root = createRoot(shadow)
    host.style.visibility = "hidden"
  }
  const reveal = () => {
    if (Array.from(shadow.querySelectorAll<HTMLLinkElement>("link")).every(link => link.sheet || link.dataset.failed)) host.style.visibility = ""
  }
  root.render(<>
    <link onLoad={reveal} onError={e=>{e.currentTarget.dataset.failed="1";reveal()}} rel="stylesheet" href="/team.generated.css?v=camel1"/>
    <link onLoad={reveal} onError={e=>{e.currentTarget.dataset.failed="1";reveal()}} rel="stylesheet" href="/roster.css?v=lens1"/>
    <link onLoad={reveal} onError={e=>{e.currentTarget.dataset.failed="1";reveal()}} rel="stylesheet" href="/placeholders.css?v=cards1"/>
    <Page {...props}/>
  </>)
  return root
}

function Wheel({images}:{images:string[]}) {
  const [paused,pause]=React.useState(()=>matchMedia("(prefers-reduced-motion: reduce)").matches)
  const [failed,fail]=React.useState<string[]>([])
  const good=images.filter(src=>!failed.includes(src))
  // Include every portrait before repeating. Keep the arc and card spacing constant.
  const count=Math.max(24,good.length)
  const step=360/count
  const moving=good.length>1
  return <div className={good.length?"mast":"mast plain"}>
    {good.length>0 && <div className="orbit" aria-hidden="true"
      style={{"--count":count/24,animationPlayState:paused||!moving?"paused":"running",animationDuration:count*4.92+"s"} as React.CSSProperties}>
      {Array.from({length:count},(_,i)=>{
        const src=good[i%good.length]
        return <img key={i} decoding="async" loading={i<5?"eager":"lazy"} src={src} style={{"--angle":i*step+"deg","--scale":count/24} as React.CSSProperties}
          alt="" referrerPolicy="no-referrer" onError={()=>fail(old=>old.includes(src)?old:[...old,src])} draggable="false"/>
      })}
    </div>}
    <h1>The people behind<br/><em>Gyanith 2027.</em></h1>
    {moving&&<button id="motion" aria-label={paused?"Play photos":"Pause photos"} onClick={()=>pause(!paused)}>
      <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor"><path d={paused?"M4 2L16 9L4 16Z":"M4 3H7V15H4ZM11 3H14V15H11Z"}/></svg>
    </button>}
  </div>
}

function Page({people,preview,ready}:Roster){
 const [q,query]=React.useState(""),[selected,select]=React.useState(0)
 const container=React.useRef<HTMLElement>(null)
 React.useEffect(()=>watchGlass(container.current!),[])
 const groups=React.useMemo(()=> (departments(people) as Group[]).map(({name,email,people},k)=>({
   name,email,items:people.map((person,j):LanyardMember & {thumb:string}=>{
     const item=member(person,name)
     if(preview&&person.sample&&Number.isInteger(person.sampleTile)) item.image="/team-sample-"+person.sampleTile+".webp"
     return {...item,thumb:person.thumbnail?item.image.replace('?', '/small?'):item.image,tone:(1+(j+k*2)%5) as LanyardMember["tone"]}
   })
 })),[people,preview])
 const images=React.useMemo(()=>Array.from(new Set(groups.flatMap(g=>g.items.map(p=>p.thumb).filter(Boolean)))),[groups])
 const filtered=React.useMemo(()=>groups.map(g=>({...g,items:g.items.filter(p=>
   (p.name+" "+p.role+" "+g.name).toLowerCase().includes(q.toLowerCase().trim())
 )})),[groups,q])
 React.useEffect(()=>{
   const spy=()=>{
     const articles=container.current?.querySelectorAll<HTMLElement>("article")
     if(!articles?.length)return
     let current=articles[0]
     for(const article of articles)if(article.getBoundingClientRect().top<innerHeight*.46)current=article
     if(articles[articles.length-1].getBoundingClientRect().bottom<=innerHeight+1)current=articles[articles.length-1]
     select(Number(current.dataset.index))
   }
   let frame=0
   const queue=()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;spy()})}
   spy()
   window.addEventListener("scroll",queue,{passive:true})
   window.addEventListener("resize",spy)
   return ()=>{cancelAnimationFrame(frame);window.removeEventListener("scroll",queue);window.removeEventListener("resize",spy)}
 },[filtered])
 React.useEffect(()=>{
   const el=container.current?.querySelector<HTMLElement>("aside [aria-current]")
   const nav=el?.parentElement
   if(el&&nav)nav.scrollTo({left:el.offsetLeft-(nav.clientWidth-el.offsetWidth)/2,top:el.offsetTop-(nav.clientHeight-el.offsetHeight)/2})
 },[selected,q])
 const jump=(i:number)=>{
   const target=container.current?.querySelector<HTMLElement>("#dept"+i)
   target?.focus({preventScroll:true})
   target?.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"instant":"smooth"})
 }
 return <>
 <Wheel images={images}/>
 <main ref={container} id="directory">
 <div className="dirhead"><h2>Team directory</h2>
 {groups.length>0&&<label><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg>
 <input aria-label="Search by name, team or role" type="search" value={q} placeholder="Name, team or role" onChange={e=>query(e.target.value)}/></label>}</div>
 {!groups.length?(ready?<p className="empty" role="status">The organising team will be announced here.</p>:
 <div className="gyPlaceholders" role="status" aria-label="Loading team">
  {[0,1,2].map(n=><div key={n} className="gyPlaceholder" aria-hidden="true"><i/><i/><i/></div>)}
 </div>):
 <div className="layout"><aside><strong>Teams</strong><nav aria-label="Jump to department">
 {filtered.map((g,i)=>g.items.length>0&&<button key={g.name} aria-current={selected===i?"location":undefined} onClick={()=>jump(i)}>{g.name}<small>{String(g.items.length).padStart(2,"0")}</small></button>)}
 </nav></aside>
 <div className="rails">
 {filtered.every(g=>!g.items.length)&&<div className="empty" role="status">No members found. <button onClick={()=>query("")}>Clear search</button></div>}
 {filtered.map((g,i)=>g.items.length>0&&<article id={"dept"+i} data-index={i} tabIndex={-1} key={g.name}>
 <h3>{g.name}</h3>
 {g.email&&<a className="mail" href={"mailto:"+g.email}>{g.email} ↗</a>}
 <TeamLanyardRail key={JSON.stringify(g.items.map(p=>p.id))} items={g.items} autoplay={false} caption="Pull a badge down or tap to flip it."/>
 </article>)}
 </div></div>}
 {preview&&<footer>Gyanith 2027 · Sample roster with AI portraits</footer>}</main>
 </>
}
