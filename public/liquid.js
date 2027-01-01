// The programme replaces its navigation on every route change. Carry the
// moving lens, including its velocity, across the handoff to the next row.
const positions = new Map()
const current = '[aria-current]:not([aria-current=false]),[aria-pressed=true],[aria-selected=true],[data-current],.on'
const groups = [
  '#festivalBar .pillLinks', '#drawer #links', '.categories', '.split nav',
  '.layout aside nav', '.tlDays', '.dayTabs', '.festivalNav', '.tierFilters',
  '.choices', '.switcher', '.stayPhotos nav',
  '.walk .years', '.gyTabs', '.tabs:has(>.tab)', '.filters:has(>.mono)'
]
const rows = groups.join(',')
const controls = 'a[href],button:not(.logout,.expandMap,:disabled)'

function bind(row, key) {
  const events = new AbortController()
  function on(name, handler, capture = false) {
    row.addEventListener(name, handler, {signal:events.signal, capture})
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const items = () => Array.from(row.children).filter(el => el.matches(controls) && el.offsetWidth)
  const selected = () => items().find(el => el.matches(current))
  const hit = e => {
    const el = e.target.closest(controls)
    return el?.parentElement === row ? el : null
  }
  const previous = positions.get(key)
  let state = previous && performance.now() - previous.time < 500 ? previous.state : null
  let target, frame, last, release, pointer, hover, lit, preventClick = false
  const axes = ['x','y','w','h','lift']
  row.classList.add('liquid')
  // Pedro's tab lens, with per-link widths and the original native hit targets.
  const magnifier=row.matches('.pillLinks')?document.createElement('span'):null
  const copies=[]
  if(magnifier){
    magnifier.setAttribute('aria-hidden','true')
    magnifier.className='navOptics'
    for(const anchor of row.querySelectorAll('a')){
      const label=document.createElement('span')
      label.append(...anchor.childNodes)
      anchor.append(label)
      const copy=label.cloneNode(true)
      magnifier.append(copy)
      copies.push({anchor,label,copy})
    }
    row.append(magnifier)
  }
  function draw(now) {
    frame = 0
    if (!row.isConnected || !target) return
    const dt = Math.min(0.032, Math.max(0.001,(now-last)/1000))
    last = now
    let moving = false
    for (const axis of axes) {
      const lift = axis === 'lift'
      const [k,damping] = lift ? (target.lift ? [420,23] : [280,22]) :
        pointer ? [540,31] : [280,20.5]
      const v = 'v'+axis
      const delta = target[axis] - state[axis]
      state[v] += (delta*k - state[v]*damping)*dt
      state[axis] += state[v]*dt
      const epsilon = lift ? .001 : .05
      if (reduced.matches || (Math.abs(delta)<epsilon && Math.abs(state[v])<epsilon*7)) {
        state[axis] = target[axis]
        state[v] = 0
      } else moving = true
    }
    const rise = Math.max(0,Math.min(1.18,state.lift))
    const speed = Math.min(1, Math.hypot(state.vx,state.vy)/1150)*rise
    const width = (state.w+24*rise)*(1+.28*speed)
    const height = (state.h+26*rise)*(1-.14*speed)
    const style = row.style
    style.setProperty('--lens-x',(state.x-width/2)+'px')
    style.setProperty('--lens-y',(state.y-height/2)+'px')
    style.setProperty('--lens-w',width+'px')
    style.setProperty('--lens-h',height+'px')
    style.setProperty('--zoom',String(1+.16*rise))
    if(magnifier){
      const mag=1+.16*Math.min(rise,1)
      for(const {anchor,label,copy} of copies){
        const mid=anchor.offsetLeft+anchor.offsetWidth/2
        const x=width/2+(mid-state.x)*mag
        copy.style.transform='translate3d('+x+'px,0,0) translateX(-50%) scale('+mag+')'
        const left=state.x-width/2-anchor.offsetLeft
        const right=left+width
        // Cut out the unmagnified glyphs underneath the moving lens.
        label.style.clipPath='polygon(0 0,'+left+'px 0,'+left+'px 100%,'+right+'px 100%,'+right+'px 0,100% 0,100% 100%,0 100%)'
      }
    }
    if (moving) frame = requestAnimationFrame(draw)
  }
  function animate() {
    if (!frame) {
      last = performance.now()
      frame = requestAnimationFrame(draw)
    }
  }
  function aim(el, lift = 0) {
    if (lit !== el) {
      lit?.removeAttribute('data-lens')
      lit = el
      lit?.setAttribute('data-lens','')
    }
    if (!el || !el.offsetWidth) {
      row.removeAttribute('data-lit')
      target = null
      return
    }
    const w = el.offsetWidth, h = el.offsetHeight
    target = {x:el.offsetLeft+w/2,y:el.offsetTop+h/2,w,h,lift:reduced.matches?0:lift}
    if (!state) state = {...target,lift:0,vx:0,vy:0,vw:0,vh:0,vlift:0}
    row.setAttribute('data-lit','')
    animate()
  }
  function sync() {
    if (pointer) return
    if (!row.contains(hover)) hover = null
    aim(hover || row.querySelector(':scope > :focus-visible') || selected())
  }
  function pulse(el) {
    clearTimeout(release)
    aim(el,1)
    release = setTimeout(sync,210)
  }
  on('pointerover',e=>{
    if (!pointer && e.pointerType==='mouse' && hit(e)) {
      hover = hit(e)
      aim(hover)
    }
  })
  on('pointerleave',()=>{hover=null;sync()})
  on('focusin',e=>{if (!pointer && hit(e)?.matches(':focus-visible')) aim(hit(e))})
  on('focusout',()=>queueMicrotask(sync))
  on('dragstart',e=>{if (pointer) e.preventDefault()})
  on('pointerdown',e=>{
    preventClick = false
    const el = hit(e)
    if (!el || !e.isPrimary || e.button!==0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    clearTimeout(release)
    pointer = {id:e.pointerId,x:e.clientX,y:e.clientY,el}
    aim(el,1)
  })
  // Capture only after crossing the drag threshold. Normal taps and modified
  // link clicks remain native, including opening a link in a new tab.
  on('pointermove',e=>{
    if (pointer?.id!==e.pointerId) return
    const dx=e.clientX-pointer.x, dy=e.clientY-pointer.y
    if (!pointer.drag && Math.hypot(dx,dy)<4) return
    if (!pointer.drag) {
      pointer.drag=true
      row.setPointerCapture(e.pointerId)
    }
    const options=items()
    const box=row.getBoundingClientRect()
    const x=e.clientX-box.left+row.scrollLeft, y=e.clientY-box.top+row.scrollTop
    const distance=el=>Math.hypot(el.offsetLeft+el.offsetWidth/2-x,el.offsetTop+el.offsetHeight/2-y)
    const el=options.reduce((a,b)=>distance(a)<distance(b)?a:b)
    pointer.el=el
    aim(el,1)
    const clamp=(v,min,max)=>Math.min(max,Math.max(min,v))
    if (options.some(item=>item.offsetLeft!==el.offsetLeft))
      target.x=magnifier?rubberBand(x,options[0].offsetWidth/2,row.clientWidth-options.at(-1).offsetWidth/2):clamp(x,target.w/2,row.scrollWidth-target.w/2)
    if (options.some(item=>item.offsetTop!==el.offsetTop))
      target.y=clamp(y,target.h/2,row.scrollHeight-target.h/2)
  })
  on('pointerup',e=>{
    if (pointer?.id!==e.pointerId) return
    const {drag,el}=pointer
    pointer=null
    hover=e.pointerType==='mouse'?el:null
    pulse(el)
    if (drag) {
      preventClick=true
      el.click()
    }
  })
  on('click',e=>{
    if (preventClick && e.detail) {
      preventClick=false
      e.preventDefault()
      e.stopImmediatePropagation()
    }
  },true)
  function cancel(){pointer=null;hover=null;sync()}
  on('pointercancel',cancel)
  on('lostpointercapture',()=>{if(pointer)cancel()})
  on('pointerleave',()=>{if(pointer&&!pointer.drag)cancel()})
  on('keydown',e=>{
    const options=items(), i=options.indexOf(hit(e))
    if (i<0 || e.altKey || e.ctrlKey || e.metaKey) return
    const index={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:options.length-1}[e.key]
    if (index===undefined) return
    e.preventDefault()
    hover=null
    const el=options[(index+options.length)%options.length]
    el.focus()
    pulse(el)
    if (!el.matches('a') || row.matches('.categories')) el.click()
  })
  const changes=new MutationObserver(sync)
  changes.observe(row,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-current','aria-pressed','aria-selected','data-current','class']})
  const size=new ResizeObserver(()=>{
    row.toggleAttribute('data-scroll',row.scrollWidth>row.clientWidth+2)
    sync()
  })
  size.observe(row)
  for (const el of row.children) size.observe(el)
  sync()
  return ()=>{
    if (state) positions.set(key,{time:performance.now(),state})
    clearTimeout(release)
    cancelAnimationFrame(frame)
    events.abort()
    size.disconnect()
    changes.disconnect()
    magnifier?.remove()
    for(const {label} of copies)label.replaceWith(...label.childNodes)
  }
}

// Art, game hit targets and map pins use button semantics but own their
// visuals. A tab group uses one continuous lens rather than separate rims.
const buttons = 'button, a:is(.registerLink,.solid,.wide,.action,.btn,.book,.cta,.button,.badge-contact,[data-pass-link]), #portActions a, #festivalStory a'
const artwork = '.footSunset,.turn,button[data-flipped],.passList button,#portStops button,#portPins button,#beacons button,#rail button,.atlas .pins button,.atlas .options button,.pin,.marker,.orbit button,[aria-label^="Flip "],[aria-label^="Show "],button:has(canvas),button:has(>img:only-child)'
export function watchGlass(root, tahoe) {
  const active=new Map()
  // Map controls use the campus theme, including dynamically added 3D controls.
  const header=root.querySelector('#festivalBar')
  const isMap=()=>location.pathname.split('/')[1]==='map'
  let onMap=isMap()
  const inMap = el => el.closest('#page[data-route="map"], #navigator') || (onMap && header?.contains(el))
  function attach(el) {
    if (!active.has(el) && !inMap(el)) active.set(el,bind(el,groups.find(s=>el.matches(s))))
  }
  function attachButton(el) {
    if (active.has(el) || inMap(el) || el.matches(artwork)) return
    if (el.matches('.revealNav,.inspectPartner,.partnerView *,.tierWall .logos *')) return
    if (el.parentElement?.matches(rows) && !el.matches('.logout,.expandMap')) return
    active.set(el,tahoe.attach(el))
  }
  function scan(node) {
    if (node.matches?.(rows)) attach(node)
    node.querySelectorAll(rows).forEach(attach)
    if (node.matches?.(buttons)) attachButton(node)
    node.querySelectorAll(buttons).forEach(attachButton)
  }
  // The header survives SPA navigations. Remove its glass bindings on
  // campus pages, then reattach them when returning to the festival.
  function syncHeader(){
    if(!header||onMap===isMap())return
    onMap=isMap()
    if(!onMap){scan(header);return}
    for(const [el,dispose] of active){
      if(!header.contains(el))continue
      dispose()
      active.delete(el)
      if(el.matches(rows)){
        el.classList.remove('liquid')
        el.removeAttribute('data-lit')
        el.querySelectorAll('[data-lens]').forEach(item=>item.removeAttribute('data-lens'))
      }
    }
  }
  scan(root)
  if(header)window.addEventListener('festival:navigate',syncHeader)
  const observer=new MutationObserver(records=>{
    if (records.some(record=>Array.from(record.removedNodes).some(n=>n.nodeType===1))) {
      for (const [row,dispose] of active) if (!root.contains(row)) {
        dispose()
        active.delete(row)
      }
    }
    for (const record of records) for (const node of record.addedNodes)
      if (node.nodeType===1 && node.isConnected) scan(node)
  })
  observer.observe(root,{childList:true,subtree:true})
  return ()=>{window.removeEventListener('festival:navigate',syncHeader);observer.disconnect();active.forEach(dispose=>dispose());tahoe.dispose()}
}

function rubberBand(val,min,max,overscroll=14){
  if(val<min)return min-overscroll*(1-Math.exp((val-min)/42))
  if(val>max)return max+overscroll*(1-Math.exp((max-val)/42))
  return val
}
