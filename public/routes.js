// URLs are usable without a click handler. Keep the city canvas and audio
// alive when navigating between pages that share the festival shell.
;(()=>{
  const paths=new Map(Object.entries({
    home:'',discover:'events',passes:'tickets',proshows:'proshow',guide:'contact',
  }))
  const keys=new Map(Array.from(paths,([key,value])=>[value,key]))
  const pages=new Set('events tickets proshow contact competitions workshops gaming schedule accommodation map certificates about partners leaderboard sponsors team arcade'.split(' '))
  const details=new Set(['events','competitions','workshops','gaming','map'])
  const path=key=>'/'+(paths.get(key)??key)
  function allowed(url){
    if(url==='/')return true
    const [,page,id,...rest]=url.split('/')
    return !rest.length&&pages.has(page)&&(id===undefined||
      (details.has(page)&&!!id))
  }
  function key(){
    const page=location.pathname.split('/')[1]
    return keys.get(page)??page
  }
  function announce(){
    for(const tag of document.querySelectorAll('link[rel="canonical"],meta[property="og:url"]')){
      const attr=tag.tagName==='LINK'?'href':'content'
      const url=new URL(tag.getAttribute(attr))
      url.pathname=location.pathname
      tag.setAttribute(attr,url.href)
    }
    dispatchEvent(new Event('festival:navigate'))
  }
  // The festival controller updates the existing shell itself. Native history
  // writes avoid scheduling a second, asynchronous Next.js route restoration.
  function writeEntry(url,replace){
    const method=replace?History.prototype.replaceState:History.prototype.pushState
    method.call(history,null,'',url)
  }
  const registrationsPath=()=>'/login?view=registrations'+(new URLSearchParams(location.search).get('preview')==='1'?'&preview=1':'')
  function go(url,replace=false,notify=true){
    if(url==='/my')return location.assign(registrationsPath())
    if(!allowed(url))return
    const preview=new URLSearchParams(location.search).get('preview')==='1'
    const next=url+(preview?'?preview=1':'')
    if(location.pathname+location.search+location.hash!==next)
      writeEntry(next,replace)
    if(notify)announce()
  }
  // Migrate bookmarks created by the old single-page site once.
  function migrate(){
    if(!location.hash)return
    const [name,...parts]=location.hash.slice(1).split('/')
    if(name==='my')return location.replace(registrationsPath())
    const url=[path(name),...parts].join('/')
    if(allowed(url))writeEntry(url+location.search,true)
  }
  window.gyRoutes={path,key,go}
  migrate()
  // A reload can leave neighbouring history entries with different Next page
  // trees. The festival shell already owns their UI and must only mount once.
  addEventListener('popstate',event=>{
    if(!allowed(location.pathname))return
    event.stopImmediatePropagation()
    migrate()
    announce()
  },true)
  document.addEventListener('click',event=>{
    if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
    const link=event.composedPath().find(node=>node instanceof HTMLAnchorElement)
    if(!link||link.target||link.hasAttribute('download')||link.classList.contains('previewFlag'))return
    if(link.origin!==location.origin||link.search||link.hash||!allowed(link.pathname))return
    event.preventDefault()
    go(link.pathname)
  })
})()
