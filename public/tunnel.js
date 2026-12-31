const track = document.querySelector('#gyTunnel')
const canvas = track.querySelector('canvas')
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const handheld=matchMedia('(max-width:820px), (pointer:coarse)')
let active = false, started = false, paint, frame, target = 0, progress = 0
let previous = 0, spin = 0, pointer, current, fading

// Intersect each camera ray with the tube. The axial coordinate picks
// the ring, then its parity offsets the photos by half a tile.
const fragmentShader = `
uniform sampler2D photos;
uniform float angle, distanceLeft, rotation;
uniform vec2 field;
uniform vec3 raised, released;
varying vec2 screen;
const vec2 grid = vec2(4.,6.);
vec2 center(vec2 p){
  float shift = .5*mod(floor(p.y),2.);
  return vec2(floor(p.x-shift)+shift,floor(p.y))+.5;
}
float rounded(vec2 p){
  vec2 d=abs(p)*vec2(1.25,1.)-vec2(.558,.437)+.067;
  return length(max(d,0.))+min(max(d.x,d.y),0.)-.067;
}
vec3 picture(vec2 id, vec2 p, vec2 dx, vec2 dy){
  float col=mod(floor(id.x),16.);
  float row=floor(id.y);
  float index=mod(col+5.*row,24.);
  vec2 base=vec2(mod(index,4.),floor(index/4.));
  return textureGrad(photos,(base+.5+p*1.085)/grid,dx/grid,dy/grid).rgb;
}
vec3 pop(vec3 under,vec3 tile,vec2 p,vec2 dx,vec2 dy,float aa){
  if(tile.z<.002)return under;
  vec2 local=p-tile.xy;
  local.x=mod(local.x+8.,16.)-8.;
  if(max(abs(local.x),abs(local.y))>.91)return under;
  float scale=1.+.235*tile.z;
  local.y-=.034*tile.z;
  float shadow=rounded((local+vec2(0.,.048))/scale);
  under*=1.-.36*tile.z*(1.-smoothstep(-.05,.19,shadow));
  float edge=rounded(local/scale);
  return mix(picture(tile.xy,local/scale,dx/scale,dy/scale),under,smoothstep(-aa,aa,edge));
}
void main(){
  vec2 v=(screen*2.-1.)*field;
  vec3 ray=vec3(v.x,sin(angle)+v.y*cos(angle),cos(angle)-v.y*sin(angle));
  float radius=max(length(ray.xy),.00001);
  float z=ray.z/radius;
  vec2 p=vec2(atan(ray.x,ray.y)*2.54647909-rotation,distanceLeft-z*3.18309886);
  // Use continuous angular derivatives across the atan seam.
  vec2 tangent=vec2(ray.y,-ray.x)/(radius*radius)*2.54647909;
  vec2 dx=vec2(dot(tangent,dFdx(ray.xy)),dFdx(p.y));
  vec2 dy=vec2(dot(tangent,dFdy(ray.xy)),dFdy(p.y));
  float aa=clamp(.55*(length(dx)+length(dy)),.001,.19);
  vec2 id=center(p);
  vec2 local=p-id;
  vec3 paper=vec3(.99,.987,.98);
  vec3 color=mix(picture(id,local,dx,dy),paper,smoothstep(-aa,aa,rounded(local)));
  color=pop(color,released,p,dx,dy,aa);
  color=pop(color,raised,p,dx,dy,aa);
  color*=1.-.28*smoothstep(4.,14.,z);
  gl_FragColor=vec4(mix(vec3(.045,.043,.055),color,smoothstep(-aa,aa,p.y)),1.);
}`

const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
function update(){
  if(!active || !paint) return
  const rect=track.getBoundingClientRect()
  target=Math.min(1,Math.max(0,-rect.top/Math.max(1,rect.height-canvas.clientHeight)))
  if(!frame)frame=requestAnimationFrame(render)
}
// Mirror the camera projection for picking. Keep the outgoing tile alive
// so that it drops back gently as the next one rises.
function pick(w,h,field,angle,left,rotation){
  if(!pointer)return
  const x=(pointer[0]/w*2-1)*field*w/h, y=(1-pointer[1]/h*2)*field
  const up=Math.sin(angle)+y*Math.cos(angle)
  const depth=(Math.cos(angle)-y*Math.sin(angle))/Math.hypot(x,up)
  const row=left-depth*10/Math.PI
  if(!(row>=0))return
  const shift=.5*(Math.floor(row)%2)
  const col=Math.atan2(x,up)*8/Math.PI-rotation-shift
  const cx=Math.floor(col)+.5, cy=Math.floor(row)+.5
  if(Math.abs(col-cx)>.449||Math.abs(row-cy)>.44)return
  return {x:((cx+shift)%16+16)%16,y:cy,lift:0}
}
function render(time){
  frame=0
  if(!active)return
  const dt=Math.min(50,time-previous)
  previous=time
  // Native touch scrolling already has momentum. Do not chase a stale
  // target after the user has reached the schedule or reversed direction.
  progress=handheld.matches?target:progress+(target-progress)*(1-Math.exp(-dt/105))
  if(Math.abs(target-progress)<.00005)progress=target
  const turn=ease((progress-.65)/.29)
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  const mobile=1-ease((w/h-.45)/.65)
  const field=(.96-.353*turn)*(1+.53*mobile)
  const angle=turn*Math.PI/2
  const end=2.52+mobile
  const left=end+(24-end)*(1-ease(progress/.88))+.75*(1-progress)
  spin+=dt*.00039*(1-turn)
  const rotation=(spin+1.2*progress)%16
  const next=pick(w,h,field,angle,left,rotation)
  if(next?.x!==current?.x||next?.y!==current?.y){
    if(current)fading=current
    current=next
  }
  if(current)current.lift+=(1-current.lift)*(1-Math.exp(-dt/78))
  if(fading){
    fading.lift*=Math.exp(-dt/105)
    if(fading.lift<.003)fading=null
  }
  paint(w,h,field,angle,left,rotation)
  if(turn<1||progress!==target||fading||(current&&current.lift<.998))frame=requestAnimationFrame(render)
}
async function start(){
  const {default:T}=await import('./three-170.js?v=summit16')
  const small=innerWidth<760
  const photos=await new T.TextureLoader().loadAsync('/tunnel-'+(small?288:432)+'.webp')
  const renderer=new T.WebGLRenderer({canvas,antialias:false,depth:false})
  photos.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())
  const uniforms={photos:{value:photos},field:{value:new T.Vector2()},angle:{value:0},
    distanceLeft:{value:0},rotation:{value:0},raised:{value:new T.Vector3()},released:{value:new T.Vector3()}}
  const scene=new T.Scene(), camera=new T.Camera()
  const material=new T.ShaderMaterial({uniforms,fragmentShader,
    vertexShader:'varying vec2 screen;void main(){screen=uv;gl_Position=vec4(position.xy,0.,1.);}'})
  const plane=new T.Mesh(new T.PlaneGeometry(2,2),material)
  plane.frustumCulled=false
  scene.add(plane)
  const setTile=(uniform,tile)=>uniform.value.set(tile?.x??0,tile?.y??0,tile?.lift??0)
  paint=(w,h,field,angle,left,rotation)=>{
    const scale=Math.min(devicePixelRatio,1.6,Math.sqrt(1800000/(w*h)))
    if(canvas.width!==Math.floor(w*scale)||canvas.height!==Math.floor(h*scale))renderer.setSize(w*scale,h*scale,false)
    uniforms.field.value.set(field*w/h,field)
    uniforms.distanceLeft.value=left
    uniforms.angle.value=angle
    uniforms.rotation.value=rotation
    setTile(uniforms.raised,current)
    setTile(uniforms.released,fading)
    renderer.render(scene,camera)
  }
  function point(event){pointer=[event.offsetX,event.offsetY];update()}
  function release(){pointer=null;update()}
  canvas.addEventListener('pointermove',event=>{if(event.pointerType==='mouse')point(event)})
  canvas.addEventListener('pointerdown',point)
  canvas.addEventListener('pointerup',event=>{if(event.pointerType!=='mouse')release()})
  canvas.addEventListener('pointerleave',release)
  canvas.addEventListener('pointercancel',release)
  window.addEventListener('scroll',update,{passive:true})
  new ResizeObserver(update).observe(canvas)
  update()
}
function visibility(visible){
  active=visible&&!motion.matches
  if(!active){cancelAnimationFrame(frame);frame=0;pointer=null;previous=0}
  track.toggleAttribute('data-flat',motion.matches||(track.hasAttribute('data-unavailable')&&(track.hasAttribute('data-flat')||track.getBoundingClientRect().top>=0)))
  if(active&&!started){
    started=true
    start().catch(()=>{track.setAttribute('data-unavailable','')
      // A late error must not collapse several screens above the reader.
      if(track.getBoundingClientRect().top>=0)track.setAttribute('data-flat','')})
  }
  update()
}
const observer=new IntersectionObserver(([entry])=>visibility(entry.isIntersecting),{rootMargin:'0px'})
observer.observe(track)
motion.addEventListener('change',()=>{observer.disconnect();observer.observe(track)})
