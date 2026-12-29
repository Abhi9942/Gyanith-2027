import {paintFacade} from './facades.js?v=summit16'
const {default:T}=await import('/three-170.js?v=summit16')

const canvas=document.querySelector('#sea'),stage=canvas.parentElement


const still=matchMedia('(prefers-reduced-motion:reduce)').matches
let seed=2717
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
function texture(w,h,paint){
 const c=document.createElement('canvas'),scale=innerWidth<760&&Math.max(w,h)>=1024?.5:1;c.width=w*scale;c.height=h*scale
 const ctx=c.getContext('2d');ctx.scale(scale,scale);paint(ctx,w,h)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
}
let painter
function stopPainter(){painter?.terminate();painter=null}
async function facade(core){
 const canvas=document.createElement('canvas'),mobile=innerWidth<760
 try{
  if(!window.OffscreenCanvas)throw Error()
  painter??=new Worker('/facades.js',{type:'module'})
  const {bitmap,next}=await new Promise((resolve,reject)=>{
   painter.onmessage=e=>resolve(e.data)
   painter.onerror=reject
   painter.postMessage({core,mobile,seed})
  })
  canvas.width=bitmap.width;canvas.height=bitmap.height
  canvas.getContext('2d').drawImage(bitmap,0,0)
  bitmap.close()
  seed=next
 }catch{
  stopPainter()
  seed=paintFacade(canvas,core,mobile,seed)
 }
 if(core)stopPainter()
 const tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}
// Yield between texture and geometry batches so input and the intro can paint.
const nextFrame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
async function build(){
await nextFrame()

// Keep the same scene graph, camera and time controls without a GPU.
let gpu=null, paper=null, ctx=null, lost=false
try{
 const context=canvas.getContext('webgl2',{alpha:true,antialias:innerWidth>760})
 if(context)gpu=new T.WebGLRenderer({canvas,context,alpha:true,antialias:innerWidth>760})
}catch{}
function usePaper(){
 lost=true;canvas.hidden=true
 if(!paper){
  paper=document.createElement('canvas');paper.id='softwareScene';paper.setAttribute('aria-hidden','true')
  canvas.after(paper);ctx=paper.getContext('2d')
 }
 paper.hidden=false
}
if(!gpu)usePaper()
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();usePaper()})
canvas.addEventListener('webglcontextrestored',()=>{if(gpu){lost=false;canvas.hidden=false;if(paper)paper.hidden=true;w=0}})
const renderer={
 setPixelRatio(v){if(!lost)gpu.setPixelRatio(v)},
 setSize(w,h,css){if(!lost)gpu.setSize(w,h,css)},
 render(root,camera){
  if(!lost){
   try{gpu.render(root,camera);if(!gpu.getContext().isContextLost())return}catch{}
   usePaper()
  }
  paper.hidden=false
  if(paper.width!==w||paper.height!==h){paper.width=w;paper.height=h}
  ctx.clearRect(0,0,w,h)
  camera.updateMatrixWorld()
  const pv=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  const mat=new T.Matrix4(),instance=new T.Matrix4(),world=new T.Matrix4(),faces=[]
  const roots=[root]
  for(const part of roots){
   if(!part.visible)continue
   part.updateWorldMatrix(true,true)
   part.traverseVisible(o=>{
    if(!o.isMesh||!o.material.color||o.material.opacity<.15)return
    const geo=o.geometry,pos=geo.attributes.position,idx=geo.index?.array
    if(!pos||pos.count>2500)return
    const col=o.material.map?new T.Color(0x89909d):o.material.color
    const base=col.clone().convertLinearToSRGB()
    for(let k=0;k<(o.isInstancedMesh?Math.min(32,o.count):1);k++){
     if(o.isInstancedMesh){o.getMatrixAt(k,instance);world.multiplyMatrices(o.matrixWorld,instance)}
     else world.copy(o.matrixWorld)
     mat.multiplyMatrices(pv,world)
     const points=[]
     for(let j=0;j<pos.count;j++){
      const v=new T.Vector3().fromBufferAttribute(pos,j).applyMatrix4(mat)
      v.x=(1+v.x)*w*.5;v.y=(1-v.y)*h*.5;points.push(v)
     }
     for(let i=0;i<(idx?idx.length:points.length);i+=3){
      const a=points[idx?idx[i]:i],b=points[idx?idx[i+1]:i+1],c=points[idx?idx[i+2]:i+2]
      if(a.z>1||b.z>1||c.z>1||a.z< -1||b.z< -1||c.z< -1)continue
      const area=(b.x-a.x)*(c.y-a.y)-(c.x-a.x)*(b.y-a.y)
      if(Math.abs(area)<.35||Math.max(a.x,b.x,c.x)<0||Math.min(a.x,b.x,c.x)>w||Math.max(a.y,b.y,c.y)<0||Math.min(a.y,b.y,c.y)>h)continue
      const normal=geo.attributes.normal
      const n=normal?new T.Vector3().fromBufferAttribute(normal,idx?idx[i]:i).transformDirection(world):null
      const light=o.material.isMeshBasicMaterial?1:n?.x*(-.24)+n?.y*.36+n?.z*.26+.69||.8
      const shade=Math.min(1.23,Math.max(.35,light))*255
      faces.push({a,b,c,z:a.z+b.z+c.z,fill:'rgb('+Math.round(base.r*shade)+','+Math.round(base.g*shade)+','+Math.round(base.b*shade)+')'})
     }
    }
   })
  }
  faces.sort((a,b)=>b.z-a.z)
  ctx.lineWidth=.65
  for(const {a,b,c,fill} of faces){
   ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(c.x,c.y);ctx.closePath()
   ctx.fillStyle=ctx.strokeStyle=fill;ctx.fill();ctx.stroke()
  }
 }
}
const scene=new T.Scene(),cam=new T.PerspectiveCamera(46,1,.1,190)
scene.fog=new T.FogExp2(0xe2d9cf,.021)
const group=parent=>{let g=new T.Group();parent.add(g);return g}
const box=new T.BoxGeometry(),white=new T.MeshBasicMaterial({color:0xffead5}),red=new T.MeshBasicMaterial({color:0xff2b11}),black=new T.MeshBasicMaterial({color:0x111013})
function block(parent,mat,x,y,z,w,h,d,geo=box){
 const obj=new T.Mesh(geo,mat);obj.position.set(x,y,z);obj.scale.set(w,h,d);parent.add(obj);return obj
}
const halo=texture(256,256,c=>{
 let g=c.createRadialGradient(128,128,0,128,128,128)
 for(let [s,a] of [[0,1],[.08,.62],[.28,.24],[1,0]])g.addColorStop(s,'rgba(255,255,255,'+a+')')
 c.fillStyle=g;c.fillRect(0,0,256,256)
})
function glow(parent,x,y,z,w,h,color,opacity){
 let m=new T.SpriteMaterial({map:halo,color,opacity,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false})
 let o=new T.Sprite(m);o.position.set(x,y,z);o.scale.set(w,h,1);parent.add(o);return o
}
const hangarScene=new T.Scene(),taskCam=new T.PerspectiveCamera(46,1,.1,190)
const keyLight=new T.DirectionalLight(0xffead4,4);keyLight.position.set(4,9,7)
hangarScene.add(keyLight,new T.HemisphereLight(0xfff6ee,0x646a78,1.8))
const repair=maintenanceFlight({scene:hangarScene,cam:taskCam,group,block,glow,box})
// Compile the drone shaders during the intro instead of on its first visible frame.
if(!still&&gpu&&!lost&&!document.getElementById('intro').hidden){
 try{gpu.compileAsync(hangarScene,taskCam).catch(()=>{})}catch{}
}
let w,h
return (p,t,x,y)=>{
 if(!document.getElementById('drawer').hidden||!stage.clientWidth||stage.style.visibility==='hidden')return
 
 canvas.style.opacity=0
 
 if(w!==stage.clientWidth||h!==stage.clientHeight){
 w=stage.clientWidth;h=stage.clientHeight;renderer.setPixelRatio(Math.min(w<720?1:1.3,devicePixelRatio,1750/w));renderer.setSize(w,h,false)}
 if(window.repairPending){
 taskCam.aspect=w/h;taskCam.updateProjectionMatrix();taskCam.updateMatrixWorld()
 repair(p,t,w,h)
 if(window.repairPending){canvas.style.opacity='1';renderer.render(hangarScene,taskCam);return}
 }
 if(paper)paper.hidden=true
}
}
let pendingFlight=false
const rememberFlight=()=>{pendingFlight=true}
addEventListener('lotusReady',rememberFlight)
async function startScene(){
 if(location.pathname&&!['/','/proshow','#competitions-stage','#workshops-stage','#gaming-stage'].includes(location.pathname))return
 removeEventListener('festival:navigate',startScene)
 try{
  window.genesis=await build()
  removeEventListener('lotusReady',rememberFlight)
  if(pendingFlight&&stage.clientWidth)window.dispatchEvent(new Event('sendMechanic'))
  if(stage.clientWidth)window.genesis(0,performance.now(),0,0)
 }catch(e){console.warn(e);stage.classList.add('no3d')}
}
if(!document.querySelector('#voyage')){addEventListener('festival:navigate',startScene);startScene()}

if(!window.genesis&&location.pathname&&!['/','/proshow','#competitions-stage','#workshops-stage','#gaming-stage'].includes(location.pathname)){
const fallback=document.querySelector('#dust'),ctx=fallback.getContext('2d')
window.genesis=(p,t)=>{
 const w=stage.clientWidth,h=stage.clientHeight,m=h>w,cx=w*.389,cy=h*(m?.454:.466),r=w*.019
 ctx.clearRect(0,0,w,h)
 if(p>.45)return
 ctx.fillStyle='#ff3020';ctx.fillRect(cx-1,cy,2,h)
 for(let s of [-1,1])for(let k of [-1,1]){
 let y=cy+s*r*(.02+.4*Math.exp(-((p-2.32)**2)*6))
 ctx.beginPath();ctx.moveTo(cx,y+s*r);ctx.lineTo(cx+k*r,y);ctx.lineTo(cx+r*.18,y-s*r*.065);ctx.closePath()
 ctx.fillStyle=k===1?'#1a191a':'#353231';ctx.fill();ctx.strokeStyle='#ff351b';ctx.stroke()
 }
}
window.genesis(0,0)
}
const $d=s=>document.querySelector(s),links=[...document.querySelectorAll('#links a')]
const nav=$d('#drawer')
links.forEach(a=>a.addEventListener('click',()=>{if(a.pathname===location.pathname)$d('#menu').click()}))
nav.addEventListener('click',e=>{if(e.target===nav)$d('#menu').click()})
const streetSign=$d('.archiveWalk')
if(!still){
 $d('#stage').addEventListener('pointermove',e=>{stage.style.setProperty('--headX',(e.clientX/innerWidth-.5)*5+'px')})
}
function illustrateArchive(){
 document.querySelectorAll('.catalog .ticket .window .object').forEach((el,i)=>{
 const tile=el.closest('.ticket')
 
 let paths=''
 const n=tile.querySelector('h3').textContent.split('').reduce((s,c)=>s+c.charCodeAt(0),0)
 for(let k=0;k<16;k++){
 const d=['M-65 0 L0 -56 65 0 0 56Z','M-62 -24L-29 -55H31L62 -24V24L29 55H-29L-62 24Z','M0 -71L66 44H-66Z','M-66 0Q0 -107 66 0Q0 107 -66 0Z'][n%4]
 paths+='<path d="'+d+'" stroke="'+(k%4?'#edd3bc':'#ff4a2b')+'" transform="rotate('+(k*(n%12+2))+') scale('+(1-k*.046)+')"/>'
 }
 el.outerHTML='<svg class="diagram" aria-hidden="true" viewBox="-85 -85 170 170" fill="none" stroke-width=".95">'+paths+'</svg>'
 })
}
new MutationObserver(illustrateArchive).observe($d('#page'),{childList:true})
illustrateArchive()




// Companion maintenance craft in the main perspective scene. Units are millimetres
// in the local rig, with the target plane calibrated to the original title.
function maintenanceFlight({scene,cam,group,block,glow,box}){
 if(still)return ()=>{}
 const title=document.querySelector('#splash h1'),mark=title.querySelector('svg')
 const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
 const rig=group(scene),body=group(rig),pod=group(body),arm=group(rig)
 rig.visible=false
 const env=texture(512,256,(ctx,w,h)=>{
 const g=ctx.createLinearGradient(0,0,10,h)
 ;['#18191c','#33363a','#a78964','#15171b','#68696a','#fff2d8','#9cabb2'].forEach((c,i)=>g.addColorStop(i/6,c))
 ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
 for(let i=0;i<37;i++){
 ctx.fillStyle=i%3?'#17191b':'#d8c4aa'
 ctx.fillRect((i*217)%512,65,3+i%17,45+i%43)
 }
 ctx.fillStyle='#ff7a41';ctx.fillRect(90,0,8,190)
 ctx.fillStyle='#fff7e0';ctx.fillRect(282,10,15,230)
 })
 env.mapping=T.EquirectangularReflectionMapping
 const material=(color,m=.74,r=.35)=>new T.MeshStandardMaterial({color,metalness:m,roughness:r,envMap:env,envMapIntensity:1.22})
 const graphite=material(0x303438),metal=material(0xb2bac0,.92,.23),dark=material(0x16191b,.42),copper=material(0xc06027,.64),shell=material(0xb5aa94,.61),ceramic=material(0xe5d7bc,.31)
 const signal=new T.MeshBasicMaterial({color:0xff4214}),led=new T.MeshBasicMaterial({color:0xfff9df})
 const cyl=new T.CylinderGeometry(1,1,1,24),sphere=new T.SphereGeometry(1,20,14)
 function disk(parent,m,x,y,z,r,h){return block(parent,m,x,y,z,r,h,r,cyl)}
 function joint(parent,m,x,y,z,r,depth){const o=disk(parent,m,x,y,z,r,depth);o.rotation.x=Math.PI/2;return o}
 function rod(parent,m,a,b,r){
 const o=disk(parent,m,0,0,0,r,a.distanceTo(b));o.position.lerpVectors(a,b,.5)
 o.quaternion.setFromUnitVectors(v(0,1,0),b.clone().sub(a).normalize());return o
 }
 function rim(parent,m,x,y,z,r,t){
 const ring=new T.Mesh(new T.TorusGeometry(r,t,8,40),m);ring.rotation.x=Math.PI/2;ring.position.set(x,y,z);parent.add(ring);return ring
 }
 // Chamfered ceramic armour, recessed heat exchangers and stabilised optical turret.
 function casing(parent,m,w,h,d,y,z){
 const s=new T.Shape(),a=w/2,b=h/2,q=Math.min(a,b)*.43
 s.moveTo(-a+q,b);for(const [x,y] of [[a-q,b],[a,b-q],[a,-b+q],[a-q,-b],[-a+q,-b],[-a,-b+q],[-a,b-q]])s.lineTo(x,y)
 s.closePath()
 const skin=new T.Mesh(new T.ExtrudeGeometry(s,{depth:d,bevelThickness:.6,bevelSize:.5,bevelSegments:2}),m)
 skin.position.set(0,y,z-d/2);parent.add(skin)
 }
 casing(pod,graphite,32,15,27,0,-1)
 casing(pod,shell,29,7,26,5,1)
 casing(pod,dark,24,6,6,1,14)
 block(pod,signal,0,2,17.3,16,.8,.7)
 for(let i=-3;i<=3;i++)block(pod,dark,i*2.3,8.9,-1,1.35,.5,12)
 const optic=group(pod);optic.position.set(0,-5,11)
 joint(optic,graphite,0,0,1,5.4,7);joint(optic,metal,0,0,5,4.6,1.2)
 joint(optic,dark,0,0,6,3.6,1.1);joint(optic,signal,0,0,6.8,1.35,.4)
 glow(optic,0,0,7,12,12,0xff4117,.7)
 const rotors=[]
 for(let side of [-1,1]){
 for(let j of [-1,1])rod(pod,graphite,v(side*9,2,j*7),v(side*35,4,j*4),2.6)
 rod(pod,metal,v(side*14,-2,-6),v(side*30,3,-1),1)
 rod(pod,graphite,v(side*10,6,-10),v(side*14,23,-13),.38)
 rod(pod,copper,v(side*10,6,-10),v(side*12,14,-11.5),.8)
 const duct=group(body);duct.position.set(side*36,4,-1);duct.rotation.z=-side*.14
 const casing=new T.Mesh(new T.LatheGeometry([[15,-4],[16.8,-4.6],[18,-2],[18,3],[17.2,4.2],[15,4],[14.6,3],[15,-4]].map(([x,y])=>new T.Vector2(x,y)),48),graphite)
 duct.add(casing)
 rim(duct,metal,0,4,0,16.3,.91);rim(duct,copper,0,-2,0,17.9,.44)
 rim(duct,dark,0,-4.5,0,16,.98)
 const fan=group(duct);rotors.push(fan)
 for(let j=0;j<10;j++){
 const vane=group(fan);vane.rotation.y=j*Math.PI/5
 block(vane,metal,8,0,0,13,.4,2.5).rotation.x=.41
 }
 disk(duct,dark,0,1,0,3.5,7);disk(duct,shell,0,5,0,2.9,2)
 for(let j=0;j<3;j++){const a=j*2*Math.PI/3;rod(duct,graphite,v(0,4,0),v(16*Math.sin(a),4,16*Math.cos(a)),.7)}
 block(duct,signal,side*17,1,0,2,2,3)
 glow(duct,side*18,1,0,12,9,0xff4819,.8)
 block(pod,led,side*11,4,16,2.3,1,1)
 glow(pod,side*11,4,17,9,5,0xfff0ce,.6)
 }
 // Two-link manipulator. Elbow location is solved in the work plane each frame.
 const links=[]
 for(const length of [34,32]){
 const bone=group(arm);links.push(bone)
 block(bone,graphite,length*.5,0,0,length,5,4)
 block(bone,shell,length*.44,1,2.3,length*.61,2.9,1.4)
 rod(bone,dark,v(1,-4),v(length*.57,-4),1.35)
 rod(bone,metal,v(length*.57,-4),v(length-1,-4),.79)
 for(const [m,r,z] of [[dark,5,0],[metal,4,3.5],[graphite,2.8,4.5],[copper,1.1,5.3]])joint(bone,m,0,0,z,r,z?1:7)
 }
 const tip=group(arm)
 joint(tip,graphite,0,0,0,4,6);joint(tip,metal,0,0,3.1,2.8,1)
 rod(tip,copper,v(),v(0,-7),2.05);rod(tip,ceramic,v(0,-7),v(0,-11),1.18)
 rod(tip,metal,v(0,-11),v(0,-14),.63)
 const flash=glow(rig,0,0,0,50,50,0xc0ecff,1),flare=glow(rig,0,0,0,63,6,0xe2f6ff,1)
 const arc=new T.PointLight(0xaedfff,0,2.2);scene.add(arc)
 const dust=new T.InstancedMesh(box,new T.MeshBasicMaterial({color:0xffb04a,transparent:true,blending:T.AdditiveBlending,depthWrite:false}),46)
 dust.frustumCulled=false;rig.add(dust)
 const sample=new T.Object3D()
 let launch=null,choice=-1,autostart=false
 function request(i){window.repairPending=true;launch=performance.now();choice=i;autostart=i<0}
 window.addEventListener('lotusReady',()=>request(-1));window.addEventListener('sendMechanic',()=>request(-1))
 for(const [i,label] of ['G','Y'].entries()){
 const b=document.createElement('button');b.className='weldKey';b.style.left=i?'16%':'0';b.setAttribute('aria-label','Send repair drone to '+label)
 b.onpointerenter=e=>{if(e.pointerType==='mouse'&&!rig.visible)request(i)}
 b.onclick=()=>{if(choice!==i||!rig.visible)request(i)}
 title.append(b)
 }
 const ease=(a,b,t)=>{const x=T.MathUtils.clamp((t-a)/(b-a),0,1);return x*x*(3-2*x)}
 function stop(){window.repairPending=false;stage.classList.remove('repairing');rig.visible=false;arc.intensity=0;launch=null}
 return (progress,time,w,h)=>{
 if(launch===null)return
 const t=(time-launch)/1000-(autostart?.52:0)
 if(progress>.075||t>(autostart?6.45:4.5)){stop();return}
 if(t<0)return
 rig.visible=true;stage.classList.add("repairing")
 const mobile=w<760,aspect=w/h,rect=mark.getBoundingClientRect()
 const travel=ease(0,2.12,t),leave=ease(autostart?4.79:2.89,autostart?6.42:4.44,t)
 const second=autostart?ease(3.12,3.93,t):choice
 const firstPass=ease(2.09,3.08,t),secondPass=ease(autostart?3.91:2.05,autostart?4.81:2.9,t)
 const g=v(126-firstPass*60,17),y=v(179+29*secondPass,37.6+23.4*secondPass)
 const point=g.lerp(y,second)
 const reach=ease(1.56,2.13,t)*(1-ease(autostart?4.8:2.89,autostart?5.36:3.34,t))
 const offscreen=1-travel+leave
 const sweep=Math.sin(Math.PI*travel)
 const scale=mobile?1.96:1.08
 const workX=point.x+(20+second*7)*scale,workY=point.y-(59+second*2)*scale-13*Math.sin(second*Math.PI)
 const u=(rect.left+rect.width*workX/892)/w
 const vPos=(rect.top+rect.height*workY/110)/h
 const sx=u*(travel-leave)+1.09*(1-travel)+1.12*leave-.098*sweep
 const sy=vPos*(travel-leave)+.348*(1-travel)+.26*leave-.123*sweep-.154*Math.sin(leave*Math.PI)
 const depth=9+offscreen*6-2.4*Math.exp(-((t-1.54)**2)/.16)
 const units=2*9*Math.tan(cam.fov*Math.PI/360)*aspect*rect.width/w/892*scale
 const ray=v(sx*2-1,1-sy*2,.3).unproject(cam).sub(cam.position).normalize()
 const dir=cam.getWorldDirection(v())
 rig.position.copy(cam.position).addScaledVector(ray,depth/ray.dot(dir))
 rig.scale.setScalar(units);rig.quaternion.copy(cam.quaternion)
 body.position.y=Math.cos(t*4.1)*1.1
 body.rotation.set(.28+.35*sweep+.08*Math.sin(t*3),.08-.7*sweep+.85*Math.sin(leave*3.14),-.37*sweep+.29*Math.sin(leave*3.14)+.03*Math.sin(t*4))
 rotors.forEach((o,i)=>o.rotation.y=t*64*(i?1:-1))
 optic.rotation.y=-.22+.16*Math.sin(3*t)
 const base=v(0,-9+body.position.y,2)
 const target=v((point.x-workX)/scale,(workY-point.y)/scale,2)
 const end=v(-8,-5,2).lerp(target.clone().add(v(0,14,0)),reach)
 const delta=end.clone().sub(base),D=T.MathUtils.clamp(delta.length(),3,65.9)
 const a=Math.atan2(delta.y,delta.x)+Math.acos(T.MathUtils.clamp((D*D+132)/(68*D),-1,1))
 const elbow=base.clone().add(v(34*Math.cos(a),34*Math.sin(a),0))
 links[0].position.copy(base);links[0].rotation.z=a;links[1].position.copy(elbow)
 links[1].rotation.z=Math.atan2(end.y-elbow.y,end.x-elbow.x)
 tip.position.copy(end);tip.rotation.z=(1-reach)*1.36
 const weld=autostart?Math.max(ease(2.1,2.2,t)-ease(3,3.11,t),ease(3.94,4.04,t)-ease(4.68,4.82,t)):ease(2.12,2.22,t)-ease(2.8,2.91,t)
 const power=weld*(.72+.28*Math.sin(t*61)**2)
 for(const fx of [flash,flare]){fx.position.copy(target);fx.material.opacity=power*1.45}
 arc.position.copy(target);rig.localToWorld(arc.position);arc.intensity=power*units*units*9500;arc.distance=units*104
 dust.visible=power>0;dust.material.opacity=power*1.6
 if(dust.visible){
 for(let i=0;i<dust.count;i++){
 const age=(t*2.61+i*.618)%1,angle=i*2.38
 const dx=(19+i%9*4)*Math.cos(angle),dy=24*Math.sin(angle)
 sample.position.copy(target).add(v(dx*age,dy*age-52*age*age,4+age*7))
 sample.scale.set(1.13*(1-age),(1.4+8*age)*(1-age),.8)
 sample.rotation.z=Math.atan2(-dx,dy-104*age);sample.updateMatrix();dust.setMatrixAt(i,sample.matrix)
 }
 dust.instanceMatrix.needsUpdate=true
 }
 }
}


if(streetSign){
 const frames=Array.from({length:9},(_,i)=>'<i style="--depth:'+i+'"></i>').join('')
 streetSign.insertAdjacentHTML('afterbegin','<div class="passage" aria-hidden="true">'+frames+'<b>2017</b><b>2019</b><b>2026</b><b>2027</b></div>')
}


document.addEventListener('input',e=>{
 const tools=e.target.closest('.crewTools')
 if(!tools)return
 const q=tools.querySelector('input').value.trim().toLowerCase(),role=tools.querySelector('select').value
 const members=[...document.querySelectorAll('.teamGrid article')]
 members.forEach(m=>m.hidden=!!((role&&role!==m.dataset.role)||!m.textContent.toLowerCase().includes(q)))
 document.querySelectorAll('.division').forEach(g=>g.hidden=!g.querySelector('.roster:not([hidden])'))
 document.querySelector('.noCrew').hidden=members.some(m=>!m.hidden)
})

// Route-local geometry. The TV is a DOM plane so embedded videos stay interactive.
function makeInstallation(host){
 const sculpture=host.matches('.kinetic')
 const gl=new T.WebGLRenderer({alpha:true,antialias:true})
 host.prepend(gl.domElement)
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(58,1,.05,70)
 gl.setPixelRatio(Math.min(devicePixelRatio,1.6))
 const group=new T.Group();scene.add(group)
 const mesh=(g,c,x,y,z,metal=.15)=>{
 const m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,roughness:.48,metalness:metal}))
 m.position.set(x,y,z);group.add(m);return m}
 const box=(x,y,z,w,h,d,c)=>mesh(new T.BoxGeometry(w,h,d),c,x,y,z)
 function bulb(x,y,z,c,p){const l=new T.PointLight(c,p,18);l.position.set(x,y,z);scene.add(l)}
 scene.add(new T.HemisphereLight(0xffe4ce,0x826775,1.35))
 bulb(3,3,2,0xff7034,43);bulb(-3,3,0,0x86ccff,48)
 const wood=0x88482f,oak=0xbf8152,coal=0x161421,ivory=0xf5dfc9
 if(sculpture){
 for(let i=0;i<15;i++){
 const ring=mesh(new T.TorusGeometry(1.43,.047,12,96),i%3?0xef763e:ivory,0,0,0,.56)
 ring.rotation.set(.3,i*.19,i*.36)
 }
 mesh(new T.IcosahedronGeometry(.68,0),0xff350d,0,0,0,.36)
 cam.position.z=4
 }else{
 box(0,2,-3.12,11,5,.2,0x54454a)
 box(0,4.3,1,11,.15,9,0x463d42)
 for(let i=-13;i<14;i++)box(i*.4,-.08,1,.389,.15,10,i%3?wood:oak)
 for(let i=-9;i<10;i++)box(i*.18,2,-2.96,.125,4.3,.12,i%2?wood:oak)
 for(const s of [-1,1]){
 box(5*s,2,1,.1,5,9,0x493b42)
 box(s*3.15,2.55,-2.96,2.32,2.34,.12,coal)
 for(let i=-1;i<=1;i++)for(let j=0;j<2;j++){
 const glass=box(s*3.15+i*.74,2.02+j*1.09,-2.86,.68,1.04,.05,0x394770)
 glass.material.emissive.setHex(0x37415e)
 }
 for(let j=0;j<9;j++)box(s*3.15,3.67-j*.053,-2.79,2.42,.035,.16,wood)
 }
 // Bed, folded blanket, pillows and stitched rug
 box(-3,.33,.04,2.5,.6,4.7,wood);box(-3,.81,.05,2.5,.36,4.6,ivory)
 box(-3,1.01,.87,2.54,.15,2.91,0x315070)
 for(let i=0;i<6;i++)box(-3,1.091,1.5+i*.1,2.55,.018,.04,ivory)
 for(let i=0;i<2;i++)box(-3.61+i*1.21,1.12,-1.61,1.07,.24,.75,ivory).rotation.x=.2
 box(.42,.02,1,3.65,.03,3.8,0x69261b)
 for(let i=0;i<21;i++)box(.42,.04,-.75+i*.17,3.49,.01,.03,i%3?wood:oak)
 // Media console
 box(0,.55,-2.34,3.7,.84,1,wood)
 for(let i=-1;i<=1;i++){box(i*1.16,.55,-1.82,1.1,.71,.06,oak);box(i*1.16,.72,-1.77,.37,.036,.05,coal)}
 box(0,2.24,-2.71,3,1.76,.18,coal)
 bulb(0,2.25,-1.82,0x84caff,9)
 // Desk, reading lamp, books, suitcase
 box(3.41,1.18,-1.6,2.65,.13,1.46,oak)
 for(let x of [2.21,4.61])for(let z of [-2.2,-1])box(x,.6,z,.11,1.2,.11,coal)
 for(let i=0;i<5;i++)box(2.76,1.3+i*.091,-1.6,.79,.085,.53,[coal,ivory,wood][i%3]).rotation.y=i*.14
 box(3.94,1.74,-1.65,.055,1.1,.055,coal)
 mesh(new T.CylinderGeometry(.25,.44,.52,36),ivory,3.94,2.26,-1.65).material.emissive.setHex(0xff8031)
 bulb(3.94,1.96,-1.64,0xff9a49,8)
 box(2.89,.69,1.18,1.21,1.32,.56,0xcd4523)
 for(let i=-1;i<=1;i+=2){box(2.89+i*.37,.69,1.18,.084,1.34,.58,coal);box(2.89+i*.18,1.57,1.18,.04,.45,.04,coal)}
 box(2.89,1.8,1.18,.41,.062,.06,coal)
// Procedural finish maps, textile folds and warm pools of light.
const maps=new Map()
function surface(kind){
 if(maps.has(kind))return maps.get(kind)
 const c=document.createElement('canvas');c.width=c.height=256
 const ctx=c.getContext('2d')
 ctx.fillStyle='#eee';ctx.fillRect(0,0,256,256)
 for(let j=0;j<3600;j++){
 const x=Math.random()*256,y=Math.random()*256
 ctx.fillStyle='rgba(30,18,9,'+Math.random()*.18+')'
 ctx.fillRect(x,y,kind==='oak'?Math.random()*75:1,kind==='weave'?3:1)
 }
 if(kind==='weave'){
 ctx.strokeStyle='#ffffff55'
 for(let j=0;j<256;j+=3){ctx.beginPath();ctx.moveTo(j,0);ctx.lineTo(j,256);ctx.stroke()}
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;maps.set(kind,map);return map
}
const inventory=[...group.children]
for(const piece of inventory){
 const color=piece.material.color.getHex()
 piece.material.map=surface([wood,oak].includes(color)?'oak':color===ivory||color===0x315070?'weave':'wall')
 piece.castShadow=true;piece.receiveShadow=true
 if(piece.position.y===1.12&&piece.position.x<0){
 piece.geometry.dispose();piece.geometry=new T.SphereGeometry(1,24,12);piece.scale.set(.61,.175,.46)
 }
}
gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap
const key=new T.SpotLight(0xffdeb5,130,15,1.25,.82)
key.position.set(1.3,4.08,2.8);key.target.position.set(0,0,-1)
key.castShadow=true;key.shadow.mapSize.set(innerWidth<700?512:1024,innerWidth<700?512:1024);key.shadow.bias=-.0003;key.shadow.normalBias=.022
scene.add(key,key.target);gl.shadowMap.autoUpdate=false;gl.shadowMap.needsUpdate=true
for(const side of [-1,1]){
 for(let j=0;j<7;j++){
 const fold=mesh(new T.CylinderGeometry(.089,.119,3.47,12),j%2?0x89432d:0xb76942,side*(3.86+j*.135),2.21,-2.56+Math.sin(j*2)*.08)
 fold.material.map=surface('weave')
 }
 for(let j=0;j<3;j++)box(side*(3.91+.21*j),1.91,-2.58,.022,3.4,.04,0xc8906e)
 box(side*3.13,1.39,-2.68,2.53,.09,.44,oak)
}
const drape=mesh(new T.PlaneGeometry(2.58,2.88,50,44),0x446681,-3,1.115,.87)
drape.rotation.x=-Math.PI/2;drape.material.map=surface('weave')
const pos=drape.geometry.attributes.position
for(let j=0;j<pos.count;j++){
 const x=pos.getX(j),y=pos.getY(j)
 pos.setZ(j,.028*Math.cos(12*x+y*3)+.018*Math.sin(9*y+x*7)+.08*Math.exp(-40*(y-.99)**2))
}
drape.geometry.computeVertexNormals()
for(const i of [-1,1])box(-3+i*1.29,.84,.87,.048,.52,2.88,0x446681)
box(-3,1.02,-2.38,2.62,1.88,.16,wood)
for(let i=0;i<6;i++)box(-4.05+i*.42,1.48,-2.28,.39,.68,.09,0x9d674b)
for(const x of [2.52,3.24])for(const z of [.92,1.44])mesh(new T.SphereGeometry(.095,10,8),coal,x,.09,z)
for(let j=-2;j<=2;j++)box(2.89+j*.15,.72,1.467,.026,1.04,.028,0xff8751)
for(const x of [-1.5,1.5]){
 mesh(new T.CylinderGeometry(.16,.11,.26,16),ivory,x,1.125,-2.14)
 for(let j=0;j<11;j++){
 const a=j*2.4,leaf=mesh(new T.SphereGeometry(1,10,6),j%2?0x517146:0x364d32,x+Math.cos(a)*.125,1.34+j*.012,-2.14+Math.sin(a)*.125)
 leaf.scale.set(.065,.215,.035);leaf.rotation.set(Math.sin(a)*.84,0,-Math.cos(a)*.84)
 }
}
box(3.9,.39,-1,.85,.71,.58,0x68301b)
for(let i=0;i<3;i++)box(3.9,.18+i*.22,-.69,.73,.18,.06,oak)
const shade=mesh(new T.CylinderGeometry(.3,.56,.42,36),coal,0,3.72,1)
mesh(new T.CylinderGeometry(.46,.46,.035,32),ivory,0,3.5,1).material.emissive.setHex(0xffc789)
box(0,4,1,.03,.8,.03,coal)
host._dispose=()=>{maps.forEach(m=>m.dispose());key.shadow.dispose()}


 }
 if(!sculpture){
 const lamps=scene.children.filter(o=>o.isLight).map(o=>[o,o.intensity])
 const strips=[]
 for(const side of [-1,1]){
 strips.push(box(side*4.91,4.06,0,.054,.04,6,0xff8135))
 strips.push(box(side*4.91,.13,0,.054,.04,6,0xff8135))
 }
 strips.push(box(0,4.06,-2.77,9.84,.055,.05,0xff8135))
 strips.push(box(0,.12,-2.77,9.84,.05,.05,0xff8135))
 for(const led of strips)led.material.emissive.setHex(0xff9656)
 const light=new T.PointLight(0x6540ff,0,12);light.position.set(-1,3,-1);scene.add(light)
 host.addEventListener('lighting',()=>{
 const night=host.closest('#lodge').classList.contains('night')
 for(const [lamp,power] of lamps)lamp.intensity=night?power*(lamp.isHemisphereLight?.17:lamp.position.y>3?.09:.32):power
 light.intensity=night?44:0
 for(const led of strips)led.material.emissive.setHex(night?0x79b8ff:0xff9656)
 dirty=true
 })
 }
 const tv=host.querySelector('.channel'),look=new T.Vector3(0,1.85,-2)
 let frame=0,elapsed=0,last=0,px=0,py=0,dirty=true
 let drag=null
 if(sculpture)host.onpointermove=e=>{if(still||e.pointerType==='touch')return;const r=host.getBoundingClientRect();px=(e.clientX-r.left)/r.width-.5;py=(e.clientY-r.top)/r.height-.5;dirty=true}
 else{
 host.addEventListener('resetLook',()=>{px=py=0;dirty=true})
 const canvas=gl.domElement
 canvas.onpointerdown=e=>{
 if(!e.isPrimary)return
 canvas.setPointerCapture(e.pointerId)
 drag={x:e.clientX,y:e.clientY,px,py,active:false}
 }
 canvas.onpointermove=e=>{
 if(!drag||!e.isPrimary)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(Math.abs(dx)+Math.abs(dy)<5&&!drag.active)return
 drag.active=true
 px=T.MathUtils.clamp(drag.px+dx/host.clientWidth*2.2,-1.18,1.18)
 py=T.MathUtils.clamp(drag.py+dy/host.clientHeight,-.65,.62)
 dirty=true
 }
 canvas.onpointerup=e=>{
 if(!drag)return
 const tap=!drag.active;drag=null
 if(!tap)return
 const r=canvas.getBoundingClientRect(),ray=new T.Raycaster()
 ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},cam)
 const hit=ray.intersectObjects(group.children)[0]
 if(!hit)return
 const {x,y,z}=hit.point
 if(x>3.26&&z<-.6&&y>1.2){host.querySelector('.lamps').click();return}
 const mode=x>2&&x<3.7&&z>.5&&z<1.7&&y<2?2:x< -1.65&&y<1.9&&z> -2.6?3:x> -1.6&&x<1.6&&y>1.3&&z< -2.5?1:0
 host.parentNode.querySelectorAll('nav button')[mode].click()
 }
 canvas.onpointercancel=canvas.onlostpointercapture=()=>drag=null
 }

 const resize=new ResizeObserver(()=>{const w=host.clientWidth,h=host.clientHeight;if(w*h){gl.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();dirty=true}})
 resize.observe(host)
 cam.position.set(0,2.35,7)
 let prev=-1,visible=true
 const io=new IntersectionObserver(([entry])=>visible=entry.isIntersecting);io.observe(host)
 function draw(now){
 if(!host.isConnected){io.disconnect();resize.disconnect();group.children.forEach(o=>{o.geometry.dispose();o.material.dispose()});host._dispose?.();gl.dispose();return}
 frame=requestAnimationFrame(draw)
 if(!visible||document.hidden||!document.getElementById('drawer').hidden||now-last<32)return
 last=now
 if(sculpture){
 if(!dirty&&still)return
 elapsed+=still?0:.009;group.rotation.set(.45+py,elapsed+px,.32)
 }else{
 const view=Number(host.closest('#lodge').dataset.view||0)
 if(prev!==view){dirty=true;prev=view}
 if(!dirty)return
 const z=Math.max(3.75,4.95/cam.aspect),wide=innerWidth>800
 const dest=new T.Vector3(...[[wide?-1.52:0,2.4,z],[wide?-.96:0,2.24,Math.max(wide?.56:.06,3.36/cam.aspect-2.61)],[.94,2.02,4.25],[.4,2.64,3.53]][view])
 const target=new T.Vector3(...[[wide?-2.02:0,1.84,-2],[wide?-1.47:0,2.24,-2.61],[wide?1.96:2.8,1.1,1.12],[wide?-4.7:-3,1,-.65]][view])
 if(view!==1){
 const len=dest.distanceTo(target)
 const direction=target.clone().sub(dest).normalize().applyAxisAngle(new T.Vector3(0,1,0),px)
 direction.y=Math.min(.43,Math.max(-.85,direction.y+py))
 target.copy(dest).addScaledVector(direction,len)
 }
 const t=still?1:drag?.active?.45:.115;cam.position.lerp(dest,t);look.lerp(target,t);cam.lookAt(look);cam.updateMatrixWorld()
 dirty=cam.position.distanceTo(dest)+look.distanceTo(target)>.002
// Map CSS pixels to the world-space TV using the camera projection.
 const m=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 const mat=new T.Matrix4().set(host.clientWidth/2,0,0,host.clientWidth/2,0,-host.clientHeight/2,0,host.clientHeight/2,0,0,1,0,0,0,0,1)
 mat.multiply(m).multiply(new T.Matrix4().makeTranslation(-1.42,3.04,-2.61)).multiply(new T.Matrix4().makeScale(2.84/640,-1.6/360,.01))
 const data=mat.elements;data[2]=data[6]=data[14]=0;data[10]=1
 Object.assign(tv.style,{transformOrigin:'0 0',transform:'matrix3d('+data.join(',')+')',opacity:view>1?0:1})
 }
 gl.render(scene,cam);if(sculpture)dirty=false
 }
 draw(performance.now())
}
const roomObserver=new IntersectionObserver(entries=>{
 for(const {target:host,isIntersecting} of entries){
  if(!host.isConnected||isIntersecting)roomObserver.unobserve(host)
  if(!host.isConnected||!isIntersecting||host.querySelector('canvas'))continue
  try{makeInstallation(host)}catch{host.classList.add('flat')}
 }
},{rootMargin:'240px'})
function mountRooms(){
 roomObserver.disconnect()
 for(const host of document.querySelectorAll('.suite,.kinetic'))if(!host.querySelector('canvas'))roomObserver.observe(host)
}
new MutationObserver(mountRooms).observe(document.querySelector('#page'),{childList:true})
mountRooms()


function campusExplorer(atlas){
 if(atlas.dataset.ready||!atlas.campusPoints)return
 atlas.dataset.ready='1'
 const bar=atlas.previousElementSibling,wrap=document.createElement('div')
 wrap.className='exploreMap'
 bar.parentNode.prepend(wrap);bar.parentNode.append(bar.parentNode.querySelector('.hunt')||document.createTextNode(''))
 bar.hidden=true
 wrap.innerHTML='<nav><button data-mode="plan">Navigate</button><button data-mode="orbit">3D</button><button data-mode="walk">Walk</button><button class="expandMap">Expand</button></nav><div class="viewer" hidden><div class="labels"></div><div class="pads"><button aria-label="Turn left">↶</button><button aria-label="Forward">↑</button><button aria-label="Back">↓</button><button aria-label="Turn right">↷</button></div></div><p class="mapStatus" role="status"></p>'
 const destinations=document.createElement('div')
 destinations.className='hostelSearch'
 destinations.innerHTML='<span>Locate on Google Maps</span>'+['Bharani Hostel','Bhavani Hostel','Ganga Hostel','Zee Blue'].map(n=>'<a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(n+' NIT Puducherry Karaikal')+'">'+n+' ↗</a>').join('')
 atlas.after(destinations)
 const surface=wrap.querySelector('.viewer'),status=wrap.querySelector('p'),pins=wrap.querySelector('.labels')
 // Keep the 2D map interactive without constructing the whole 3D campus.
 const navButtons=wrap.querySelectorAll('[data-mode]')
 navButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode==='plan')))
 status.textContent='Pick endpoints or use GPS · Drag and pinch to explore. Routes are estimates.'
 let dispose,expanded=false
 const expandButton=wrap.querySelector('.expandMap')
 expandButton.onclick=()=>{
  expanded=!expanded
  document.body.classList.toggle('bigAtlas',expanded)
  expandButton.textContent=expanded?'× Close':'Expand'
  window.dispatchEvent(new Event('resize'))
 }
 const escape=e=>{if(e.key==='Escape'&&expanded)expandButton.click()}
 addEventListener('keydown',escape)
 navButtons.forEach(button=>button.onclick=()=>{
  if(button.dataset.mode==='plan'){if(!expanded)wrap.scrollIntoView({block:'start'});return}
  removeEventListener('keydown',escape)
  dispose=initWorld()
  if(atlas.route?.length)atlas.refreshLine(atlas.route)
  button.onclick()
 })
 return ()=>{
  removeEventListener('keydown',escape)
  if(dispose)dispose()
  else{atlas.stopGPS?.();document.body.classList.remove('bigAtlas')}
 }
 function initWorld(){
 const world=new T.Scene(),cam=new T.PerspectiveCamera(52,1,.07,5200),model=new T.Group()
 world.add(model)
 const mapSky=new T.HemisphereLight(0xfff3dd,0x8f9eaa,2);world.add(mapSky)
 const sun=new T.DirectionalLight(0xffdda0,2.25);sun.position.set(-500,700,350);world.add(sun)
 const mats=new Map()
 function add(g,c,x,y,z){
 if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,side:T.DoubleSide}))
 const o=new T.Mesh(g,mats.get(c));model.add(o);o.position.set(x,y,z);return o
 }
 const slab=(x,y,z,w,h,d,c)=>add(new T.BoxGeometry(w,h,d),c,x,y,z)
 slab(0,-4,0,1700,7,1300,0x93a376)
 function heightOf(shape){
 if(shape.matches('.hostel'))return shape.getBBox().x<700?12:19.8
 if(shape.dataset.height)return Number(shape.dataset.height)
 const b=shape.getBBox()
 if(b.y>700&&b.width>75)return 13.6
 if(b.y<475&&b.width<40)return 10
 return 9+Math.min(17,b.width/5)
 }
 function facadeColor(shape){
 if(shape.matches('.zee'))return 0x117f82; if(shape.matches('.hostel'))return 0xede7da
 if(shape.matches('.pent'))return 0xf6ebd9
 if(shape.matches('.quarters'))return 0xf5e2cd
 const b=shape.getBBox()
 if(b.y<475)return 0xf5f2e9
 return b.x>885?0xf4e4c6:0xfaf7ed
 }
 function trimColor(shape){
 const b=shape.getBBox()
 return b.y<475?0x6895ae:b.x<1015?0x478785:0xd5af73
 }
 // World coordinates use south-positive z.
 const terrain=[]
 const boundary=[]
 function blocked(a,b){
 if(Math.abs(a-95)<15.5&&Math.abs(b-452)<3.2&&(Math.abs(a-95)<4.35||Math.abs(a-95)>12.2))return true
 for(const [x0,z0,dx,dz,l] of boundary){
 if(Math.abs(a-x0)>Math.abs(dx)+1||Math.abs(b-z0)>Math.abs(dz)+1)continue
 const t=Math.max(0,Math.min(1,((a-x0)*dx+(b-z0)*dz)/l))
 if((a-x0-t*dx)**2+(b-z0-t*dz)**2<1)return true
 }
 for(const {wall,pond,points,minX,maxX,minZ,maxZ} of terrain){
 if(!(wall||pond)||a<minX-1||a>maxX+1||b<minZ-1||b>maxZ+1)continue
 let inside=false
 for(let i=0,j=points.length-1;i<points.length;j=i++){
 const [u,v]=points[j],[s,t]=points[i],dx=s-u,dz=t-v
 const k=Math.max(0,Math.min(1,((a-u)*dx+(b-v)*dz)/(dx*dx+dz*dz||1)))
 if((a-u-k*dx)**2+(b-v-k*dz)**2<.64)return true
 if((v>b)!=(t>b)&&a<u+(b-v)*dx/dz)inside=!inside
 }
 if(inside)return true
 }
 return false
 }
 function spawn(){
 if(!blocked(x,z))return
 for(let r=1;r<300;r++)for(let i=0;i<48;i++){
 const a=x+r*Math.sin(i*Math.PI/24),b=z+r*Math.cos(i*Math.PI/24)
 if(!blocked(a,b)){x=a;z=b;return}
 }
 }
 function paintPlan(w,h){
 const c=paper.getContext('2d'),walk=mode==='walk',k=walk?5/strideZoom:Math.min(w/1550,h/955)*1850/dist
 paper.width=w;paper.height=h
 c.fillStyle='#aac5a3';c.fillRect(0,0,w,h)
 const project=([a,b],y=0)=>{
 a-=walk?x:aim.x;b-=walk?z:aim.z
 return [w/2+k*(a*Math.cos(yaw)-b*Math.sin(yaw)),h*(walk?.62:.5)+k*((a*Math.sin(yaw)+b*Math.cos(yaw))*.69-y*.72)]
 }
 const poly=(pts,color,line=0)=>{
 c.beginPath();for(const p of pts)c.lineTo(...p)
 if(line){c.lineWidth=line;c.strokeStyle=color;c.stroke()}else{c.fillStyle=color;c.fill()}
 }
 const blocks=[]
 for(const item of terrain){
 const {points,wall,road,pond,height}=item,base=points.map(p=>project(p))
 if(wall)blocks.push({color:item.color,base,top:points.map(p=>project(p,height)),depth:Math.max(...base.map(p=>p[1]))})
 else poly(base,road?'#586163':pond?'#609aba':'#85ad7a',road?Math.max(1,7*k):0)
 }
 for(const {base,top,color} of blocks.sort((a,b)=>a.depth-b.depth)){
 base.forEach((p,i)=>{const j=(i+1)%base.length;poly([p,base[j],top[j],top[i]],p[0]>base[j][0]?'#927e70':color)})
 if(walk)base.forEach(([a,b],i)=>{const [u,v]=base[(i+1)%base.length],n=Math.floor(Math.hypot(u-a,v-b)/19)
 for(let j=0;j<n;j++)for(let t=10;t<b-top[i][1];t+=14){const f=(j+.5)/n;c.fillStyle='#315264';c.fillRect(a+(u-a)*f-4,b+(v-b)*f-t,8,6)}})
 poly(top,'#fff1d9')
 }
 if(atlas.route?.length)poly(atlas.route.map(([a,b])=>project([a-810,b-602],.4)),'#0754df',4)
 for(const [u,v,dx,dz] of boundary)poly([project([u,v]),project([u+dx,v+dz])],'#f6efdc',Math.max(1,k*.45))
 for(const a of [81,95,109])poly([project([a-2,454]),project([a+2,454]),project([a+2,454],10),project([a-2,454],10)],'#f7f2e7')
 poly([project([79,454],10),project([111,454],10)],'#fff',Math.max(2,k*2))
 if(walk){
 c.save();c.translate(w/2,h*.62)
 poly([[0,-19],[12,10],[0,6],[-12,10]],'#ed371a');c.strokeStyle='white';c.lineWidth=2;c.closePath();c.stroke();c.restore()
 }
 return project
 }
 let paper

 for(const shape of atlas.querySelectorAll('svg.terrain path')){
 const v=(shape.getAttribute('d').match(/-?[\d.]+,-?[\d.]+/g)||[]).map(s=>{const [x,z]=s.split(',').map(Number);return new T.Vector2(x-810,602-z)})
 if(v.length<2)continue
 const wall=shape.matches('.building'),points=v.map(p=>[p.x,-p.y]),xs=points.map(p=>p[0]),zs=points.map(p=>p[1])
 terrain.push({color:wall?"#"+facadeColor(shape).toString(16).padStart(6,"0"):null,points,wall,road:shape.matches('.road'),pond:shape.matches('.pond'),height:wall?heightOf(shape):0,minX:Math.min(...xs),maxX:Math.max(...xs),minZ:Math.min(...zs),maxZ:Math.max(...zs)})
 if(shape.matches('.road')){
 const breadth=shape.matches('.survey')?5.6:8.7
 for(let i=1;i<v.length;i++){
 const a=v[i-1],b=v[i],p=a.clone().lerp(b,.5),ang=Math.atan2(b.y-a.y,b.x-a.x)
 slab(p.x,0,-p.y,a.distanceTo(b)+1,.3,breadth,0x505860).rotation.y=ang
 if(breadth>6)slab(p.x,.17,-p.y,a.distanceTo(b),.045,.24,0xe1d8b6).rotation.y=ang
 }
 }else if(shape.matches('.building,.pond,.field')){
 const base=new T.Shape(v),height=shape.matches('.building')?heightOf(shape):.2
 const geo=new T.ExtrudeGeometry(base,{depth:height,bevelEnabled:false});geo.rotateX(-Math.PI/2)
 add(geo,height>1?facadeColor(shape):shape.matches('.parking')?0xaaa8a1:shape.matches('.sand')?0xdac498:shape.matches('.pond')?0x497a7a:shape.matches('.court')?0x4577a7:0x83ab69,0,0,0)
 if(height>1){
 const roof=new T.ShapeGeometry(base);roof.rotateX(-Math.PI/2);add(roof,shape.matches('.sketch')?0x90b8be:shape.matches('.survey')?0xeeeae3:0xb9bcb8,0,height+.08,0)
 }
 }
 }
 // Batch facade details and roadside planting into a few draw calls.
 const parts=new Map()
 function stamp(type,x,y,z,w,h,d,rotation,color){
 if(!parts.has(type))parts.set(type,[])
 const mat=new T.Matrix4().makeRotationY(rotation)
 mat.scale(new T.Vector3(w,h,d));mat.setPosition(x,y,z)
 parts.get(type).push([mat,color])
 }
 for(const [i,p] of terrain[0].points.entries()){
 if(!i)continue
 const [u,v]=terrain[0].points[i-1],dx=p[0]-u,dz=p[1]-v,L=Math.hypot(dx,dz)
 if(L<.05||Math.abs(u+dx/2-95)<17&&Math.abs(v+dz/2-452)<6)continue
 const angle=-Math.atan2(dz,dx),count=Math.ceil(L/5.6)
 boundary.push([u,v,dx,dz,L*L])
 stamp('box',u+dx/2,1.03,v+dz/2,L+.13,2.14,.31,angle,0xe1d9c5)
 stamp('box',u+dx/2,2.17,v+dz/2,L+.16,.12,.42,angle,0xfaf3e7)
 for(let k=0;k<count;k++){
 const x=u+dx*k/count,z=v+dz*k/count
 stamp('box',x,1.17,z,.48,2.37,.55,angle,0xfff6e6)
 stamp('box',x,2.39,z,.59,.12,.66,angle,0xd7cabb)
 }
 }
 for(const shape of atlas.querySelectorAll('svg.terrain path.building')){
 const v=(shape.getAttribute('d').match(/-?[\d.]+,-?[\d.]+/g)||[]).map(s=>{let [x,z]=s.split(',').map(Number);return new T.Vector2(x-810,z-602)})
 const h=heightOf(shape)
 for(let i=0;i<v.length;i++){
 const a=v[i],b=v[(i+1)%v.length],len=a.distanceTo(b)
 if(len<4)continue
 const angle=-Math.atan2(b.y-a.y,b.x-a.x),mid=a.clone().lerp(b,.5)
 stamp('box',mid.x,h-.25,mid.y,len,.72,.8,angle,trimColor(shape))
 if(shape.matches('.zee')){
 stamp('box',mid.x,2.1,mid.y,len,2.45,.3,angle,0x183c45)
 stamp('box',mid.x,1,mid.y,len,.14,.7,angle,0xe2d7c3)
 stamp('box',mid.x,h,mid.y,len,.5,2.2,angle,0xfff8e5)
 for(let k=0;k<len;k+=4.2){
 const pillar=a.clone().lerp(b,k/len)
 stamp('box',pillar.x,h/2,pillar.y,.42,h,1,angle,0xfff6e8)
 }
 continue
 }
 const bays=Math.floor(len/4),bounds=shape.getBBox()
 if(len>10){
 const hostel=shape.matches('.hostel'),pent=shape.matches('.pent')
 stamp('box',mid.x,.4,mid.y,len,.8,.62,angle,0x9e998a)
 stamp('box',mid.x,h+.4,mid.y,len,.85,.31,angle,0xf7efdf)
 for(let k=0;k<=bays;k+=hostel?3:4){
 const loc=a.clone().lerp(b,k/bays)
 stamp('box',loc.x,h/2,loc.y,pent?1.25:.58,h+.4,.92,angle,pent?0xc77a45:hostel?0xdec8b3:0xf9f6e9)
 }
 if(pent||hostel){
 for(let y=4.1;y<h;y+=3.95)stamp('box',mid.x,y,mid.y,len,.35,1.3,angle,0xfbf3e4)
 }
 }
 const admin=Math.abs(bounds.x-1023)<2&&Math.abs(bounds.y-740)<2
 const science=Math.abs(bounds.x-910)<2&&Math.abs(bounds.y-724)<2
 if((admin||science)&&len>11&&mid.y>bounds.y-602+bounds.height*.75){
 const span=Math.min(len,admin?23:35)
 stamp('box',mid.x,admin?h:4.5,mid.y,span,.57,5,angle,admin?0xffedcf:0x499dcc)
 for(let j=-2;j<=2;j++){
 const p=mid.clone().lerp(b,j*span/len*.46)
 stamp('box',p.x,admin?h/2:2.2,p.y+1.9,admin?1:.38,admin?h:4.4,.65,angle,0xfff5dc)
 }
 }
 if(shape.getBBox().y>700&&len>18){
 for(let k=0;k<=bays;k+=2){
 const col=a.clone().lerp(b,k/bays)
 stamp('box',col.x,h/2,col.y,.61,h,.86,angle,admin?0xffe6c2:science?0x499dcc:trimColor(shape))
 }
 }
 for(let floor=2.7;floor<h-1.3;floor+=3.95){
 stamp('box',mid.x,floor+1.2,mid.y,len,.26,.77,angle,0xf0efdf)
 for(let k=0;k<bays;k++){
 const point=a.clone().lerp(b,(k+.5)/bays)
 if(shape.matches('.hostel')){
 stamp('box',point.x,floor+.99,point.y,3,.17,1.5,angle,0x95b4bf)
 stamp('box',point.x,floor-.95,point.y,2.9,.21,.84,angle,0xdee3e4)
 for(const dx of [-.94,0,.94])stamp('box',point.x+dx*Math.cos(angle),floor,point.y-dx*Math.sin(angle),.07,1.95,.32,angle,0xbfc9cc)
 }
 stamp('box',point.x,floor,point.y,2.6,1.98,.25,angle,(k+i)%4?0x406270:0x25465a)
 }
 }
 }
 }
 for(const shape of atlas.querySelectorAll('svg.terrain path.road')){
 const pathLength=shape.getTotalLength()
 for(let n=10;n<pathLength-8;n+=shape.matches('.survey')?44:19){
 const a=shape.getPointAtLength(n),b=shape.getPointAtLength(n+1)
 if(a.x<8||a.y<15||a.y>1180||a.x>1600)continue
 for(let side of [-1,1]){
 const x=a.x-810+side*10*(b.y-a.y),z=a.y-602-side*10*(b.x-a.x)
 if(x>67&&x<121&&z>230||x>95&&x<209&&z>162&&z<245||x> -137&&x< -55&&z> -146&&z< -60)continue
 const h=5.6+Math.sin(n)*1.4
 stamp('box',x,h/2,z,.63,h,.63,0,0x71492f)
 stamp('tree',x,h,z,3.3,3.7,3.2,n,n%4?0x345f46:0x51793a)
 }
 }
 }
 // White colonnade around the shop, planted courtyard and service roof details.
 for(let i=0;i<6;i++){
 stamp('box',-106+i*2.6,2.35,-107+i*.7,.43,4.7,.5,.22,0xf8efda)
 }
 stamp('box',-99,4.65,-105,16,.5,6,-.22,0xfff4e3)
 stamp('box',-110,2.3,-103,6,3.6,.32,-.42,0xe99337)
 for(let i=0;i<6;i++)stamp('box',-51+i*5,15.95,-411-i*1.45,3,1.7,2.3,.31,0x387a95)
 for(let i=0;i<10;i++){
 const a=i*Math.PI/5
 stamp('tree',202+Math.cos(a)*16,3.6,-13+Math.sin(a)*16,2.5,3.7,2.5,a,0x4c7b41)
 }
 for(const [type,batch] of parts){
 const obj=new T.InstancedMesh(type==='box'?new T.BoxGeometry():new T.DodecahedronGeometry(1,0),new T.MeshStandardMaterial({roughness:.85}),batch.length)
 batch.forEach(([m,c],i)=>{obj.setMatrixAt(i,m);obj.setColorAt(i,new T.Color(c))})
 model.add(obj)
 }


// The coordinate origin is the participant's feet. Y is height in metres.
 const visitor=new T.Group();world.add(visitor)
 const joint=(parent,x,y,z)=>{const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
 const skin=0xaa6743,tee=0xe94e2c,jeans=0x233449,shoe=0x191c22
 function segment(parent,c,x,y,z,w,h,d,rect=false){
 const geo=rect?new T.BoxGeometry(1,1,1):new T.SphereGeometry(.5,14,10)
 const part=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,roughness:.76}))
 part.scale.set(w,h,d);part.position.set(x,y,z);parent.add(part);return part
 }
 const pelvis=joint(visitor,0,.93,0),chest=joint(pelvis,0,.08,0)
 segment(pelvis,jeans,0,.01,0,.37,.24,.27)
 segment(chest,tee,0,.235,0,.48,.62,.31)
 segment(chest,skin,0,.53,0,.125,.19,.13)
 segment(chest,skin,0,.674,-.018,.22,.284,.236)
 segment(chest,0x19191c,0,.732,.018,.245,.206,.244)
 segment(chest,0x142330,0,.25,.174,.375,.49,.22)
 segment(chest,0x34485e,0,.19,.249,.32,.275,.114)
 segment(chest,0xffb77a,0,.23,.307,.105,.037,.012,true)
 const limbs=[]
 for(const side of [-1,1]){
 segment(chest,0x191f29,side*.143,.397,.038,.056,.28,.26)
 const hip=joint(pelvis,side*.105,-.035,0)
 segment(hip,jeans,0,-.196,0,.177,.509,.201)
 const knee=joint(hip,0,-.409,0)
 segment(knee,jeans,0,-.182,.014,.13,.457,.154)
 segment(knee,shoe,0,-.397,-.05,.144,.131,.273)
 segment(knee,0xf4ebd7,0,-.44,-.05,.145,.052,.273,true)
 const shoulder=joint(chest,side*.228,.401,0)
 segment(shoulder,tee,side*.015,-.062,0,.145,.243,.162)
 segment(shoulder,skin,side*.026,-.19,0,.109,.307,.12)
 const elbow=joint(shoulder,side*.028,-.298,0)
 segment(elbow,skin,0,-.116,0,.096,.301,.112)
 segment(elbow,skin,0,-.279,0,.085,.14,.107)
 limbs.push({side,hip,knee,shoulder,elbow})
 }
 const shadow=segment(visitor,0x233128,0,.006,.09,.64,.013,.89)
 shadow.material.transparent=true;shadow.material.opacity=.4
 let stride=0
 function follow(dt){
 const walking=walkPath.length>0||keys.has('up')!==keys.has('down')
 visitor.visible=true
 visitor.position.set(x,.18,z);visitor.rotation.y=yaw
 if(walking)stride+=dt*10*(keys.has('up')?1:-1)
 const phase=walking?Math.sin(stride):0
 pelvis.position.y=.93+(walking?.044*Math.abs(phase):0)
 chest.rotation.y=.13*phase
 for(const limb of limbs){
 const r=phase*limb.side
 limb.hip.rotation.x=.55*r
 limb.knee.rotation.x=-.07-(walking?Math.max(0,limb.side*Math.cos(stride))*.8:0)
 limb.shoulder.rotation.x=-.46*r
 limb.elbow.rotation.x=.24+.16*Math.abs(r)
 }
 let reach=.4
 while(reach<4.6*strideZoom&&!blocked(x+Math.sin(yaw)*reach,z+Math.cos(yaw)*reach))reach+=.25
 cam.position.set(x+Math.sin(yaw)*reach,2.7+pitch*3+Math.max(0,strideZoom-1)*1.7,z+Math.cos(yaw)*reach)
 cam.lookAt(x-Math.sin(yaw)*2,1.44,z-Math.cos(yaw)*2)
 }


// South entrance. Each arch is open from the road surface to its curved soffit.
 const trim=0xf5f3ec,stone=0xe2e1dc
 const signTextures=[]
 function sign(text,x,y,z,w,h,angle,back='#ecebe7',ink='#233751'){
 const board=document.createElement('canvas');board.width=1024;board.height=156
 const ctx=board.getContext('2d');ctx.fillStyle=back;ctx.fillRect(0,0,1024,156)
 ctx.fillStyle=ink;ctx.font='bold 65px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,512,80,970)
 const tex=new T.CanvasTexture(board);tex.colorSpace=T.SRGBColorSpace;signTextures.push(tex)
 const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}))
 o.rotation.y=angle;o.position.set(x,y,z);model.add(o);return o
 }
 const gx=95,gz=452
 const cap=new T.Shape();cap.moveTo(-12.5,0);cap.lineTo(0,1.62);cap.lineTo(12.5,0);cap.closePath()
 add(new T.ExtrudeGeometry(cap,{depth:4.8,bevelEnabled:false}),0xf9f7ef,gx,12.1,gz-2.4)
 for(const side of [-1,1]){
 for(let i=0;i<5;i++)slab(gx+side*(9.5+i),9.72,gz+3.05,.42,.55,.25,0xe4ded4)
 slab(gx+side*6.25,12.97,gz,12.7,.18,5.1,0xddd8ce).rotation.z=-side*.13
 for(let i=0;i<4;i++)slab(gx+side*(16+i*3.7),1.25,gz,.5,2.5,.72,trim)
 }
 for(let i=-10;i<=10;i++)slab(gx+i*1.2,11.57,gz+2.5,.38,.54,.35,trim)
 sign('NITPY',gx,5.92,gz+2.53,2.6,1,0,'#eeebe2','#134e96')
 slab(gx,.02,gz+13,38,.12,31,0x999895)
 slab(gx,9.7,gz,31,2.5,6,trim)
 slab(gx,11,gz,32,.33,6.5,stone)
 slab(gx,11.55,gz,28,.8,5,trim)
 slab(gx,12,gz,29,.21,5.7,stone)
 slab(gx,4.24,gz,7,8.48,5,trim)
 for(let side of [-1,1]){
 const c=gx+side*8.3
 const shape=new T.Shape()
 shape.moveTo(-4,8.55);shape.lineTo(-4,5.4);shape.bezierCurveTo(-4,9,4,9,4,5.4);shape.lineTo(4,8.55);shape.closePath()
 add(new T.ExtrudeGeometry(shape,{depth:4.9,bevelEnabled:false}),trim,c,0,gz-2.45)
 for(let n of [-1,1]){
 const x=c+n*4.56
 slab(x,4.25,gz,1.25,8.5,5,trim)
 for(const z of [gz-2.56,gz+2.56]){
 add(new T.CylinderGeometry(.31,.39,8.45,16),trim,x,4.25,z)
 slab(x,.29,z,1,.58,1,stone);slab(x,8.3,z,1,.32,1,stone)
 }
 }
 slab(gx+side*14,4.24,gz,2.4,8.48,5,trim)
 slab(gx+side*14,5.1,gz+2.52,.69,4,.1,0x394857)
 slab(gx+side*23,1,gz,16,2,.45,stone)
 }
 add(new T.CylinderGeometry(3.35,3.35,3.6,40),trim,gx,1.8,gz+1.42)
 for(let i=-3;i<=3;i++){const a=i*.347
 slab(gx+3.37*Math.sin(a),1.9,gz+1.42+3.37*Math.cos(a),.64,1.85,.11,0x344251).rotation.y=a}
 sign('NATIONAL INSTITUTE OF TECHNOLOGY PUDUCHERRY',gx,9.72,gz+3.03,26,1.97,0)
 sign('NATIONAL INSTITUTE OF TECHNOLOGY PUDUCHERRY',gx,9.72,gz-3.03,26,1.97,Math.PI)
 // Forecourt, pedestrian edge and the administration portico.
 for(let k=0;k<6;k++){
 slab(246+k*3,6.4,221,.85,12.8,1.2,0xfaf1e1)
 }
 slab(253.5,13,219.5,20,1,5,0xfaf1e1)
 sign('ADMINISTRATIVE BLOCK',253.5,12.8,222.1,17,1.25,0)
 sign('SCIENCE BLOCK',137,7.6,181,15,1.4,0)
 sign('ZEE BLUE',-84,4,-96.5,9,1.35,.312,'#096964','#fff6dc')
 // Court lines and baskets follow the hostel court bearing.
 const bearing=Math.atan2(2,29),C=Math.cos(bearing),S=Math.sin(bearing)
 function court(u,y,v,w,h,d,color=0xf5f2e6){
 return slab(-25+C*u+S*v,y,-366.5-S*u+C*v,w,h,d,color).rotation.y=bearing
 }
 court(0,.236,0,.1,.035,14)
 const circle=add(new T.RingGeometry(1.72,1.83,48),0xf5f2e6,-25,.26,-366.5);circle.rotation.x=-Math.PI/2
 for(const side of [-1,1]){
 court(0,.236,7*side,28,.035,.1)
 court(14*side,.236,0,.1,.035,14)
 court(8.5*side,.236,0,.1,.035,4.8)
 for(const end of [-1,1])court(11.25*side,.236,end*2.4,5.5,.035,.1)
 court(14.2*side,1.85,0,.18,3.4,.18,0x273347)
 court(13.6*side,3.52,0,1.3,.16,.16,0x273347)
 court(13*side,3.7,0,.13,1.1,1.9)
 const rim=add(new T.TorusGeometry(.29,.04,6,24),0xff5329,-25+C*12.62*side,3.28,-366.5-S*12.62*side)
 rim.rotation.x=Math.PI/2
 }
 for(let n=0;n<12;n++)slab(139+n*3.2,.14,229,.09,.035,5,0xe4dfcf)
 // Stage faces west into the Science Block parking lot.
 const sx=200,sz=195
 slab(sx,.75,sz,8,1.4,20,0x191b21)
 slab(sx+3,5.1,sz,.55,7.6,19,0x12131a)
 slab(sx,9.52,sz,9,.52,22,0x292831)
 for(const side of [-1,1]){
 for(const x of [sx-3.8,sx+3.8])for(const n of [-1,1])slab(x,5,sz+side*9.7+n*.26,.13,9,.13,0x69686c)
 for(let j=0;j<8;j++)slab(sx-3.84,1.85+j,sz+side*9.7,.12,1.16,.12,0x979699).rotation.x=j%2?.52:-.52
 for(let j=0;j<4;j++)slab(sx-3.9,7.77-j*.82,sz+side*8.4,1.2,.76,1.1,0x101018)
 }
 sign('G Y A N I T H    /    2 7',sx+2.68,5.25,sz,15,3.4,-Math.PI/2,'#230f25','#ffe3bd')
 const beams=[]
 for(let i=0;i<7;i++){
 const col=[0x80ceff,0xff523b,0xffbd6a][i%3],source=new T.Vector3(sx-3.6,8.72,sz+(i-3)*2.18)
 const light=new T.Mesh(new T.SphereGeometry(.32,10,8),new T.MeshBasicMaterial({color:col}))
 light.position.copy(source);model.add(light)
 const beam=new T.Mesh(new T.CylinderGeometry(.1,2.75,1,20,1,true),new T.MeshBasicMaterial({color:col,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}))
 model.add(beam);beams.push({beam,source})
 }
 const wash=new T.PointLight(0xff7056,0,29);wash.position.set(sx-4,4.2,sz);world.add(wash)
 let lighting=false
 function showLights(now){
 const range=Math.hypot(x-sx,z-sz)
 const level=mode==='walk'?T.MathUtils.clamp((85-range)/65,0,1):.16
 lighting=mode==='walk'&&level>0&&!still&&surface.getBoundingClientRect().top<innerHeight&&surface.getBoundingClientRect().bottom>0
 const time=still?0:now*.00078
 wash.intensity=level*430
 beams.forEach(({beam,source},i)=>{
 beam.visible=level>0
 if(!beam.visible)return
 const dest=new T.Vector3(sx-17-Math.cos(time+i)*5,.16,sz+(i-3)*3.6+Math.sin(time+i*.6)*6)
 beam.position.copy(source).lerp(dest,.5);beam.scale.y=source.distanceTo(dest)
 beam.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),source.clone().sub(dest).normalize())
 beam.material.opacity=level*.127
 })
 }


 const labels=atlas.campusPoints.filter(p=>p.xy).sort((a,b)=>Number(b.name==='Science Block stage')-Number(a.name==='Science Block stage')).slice(0,60).map(p=>{
 const el=document.createElement('span');el.textContent=p.name;pins.append(el)
 return {el,p:new T.Vector3(p.xy[0]-810,31,p.xy[1]-602)}
 })
 let trace,gpsMarker
 atlas.refreshLine=path=>{
 if(trace){world.remove(trace);trace.geometry.dispose();trace.material.dispose();trace=null}
 if(!path.length){if(gpsMarker)gpsMarker.visible=false;if(mode!=='plan')queue();return}
 const curve=new T.CatmullRomCurve3(path.map(([x,y])=>new T.Vector3(x-810,.64,y-602)))
 if(path.length>1){
 trace=new T.Mesh(new T.TubeGeometry(curve,Math.min(500,path.length*2),1.15,5,false),new T.MeshBasicMaterial({color:0x105cff}))
 world.add(trace)
 }
 if(!gpsMarker)gpsMarker=add(new T.SphereGeometry(3,12,8),0x1e63ff,0,0,0)
 gpsMarker.visible=true;gpsMarker.position.set(path[0][0]-810,3,path[0][1]-602)
 if(mode!=='plan')queue()
 }
 let mode='plan',gl,yaw=0,pitch=.84,dist=1650,x=88,z=428,drag,frame=0,last=0,disposed=false
 const keys=new Set(),modes=wrap.querySelectorAll('[data-mode]')
const jump=document.createElement('select')
 jump.setAttribute('aria-label','Walk to a campus landmark')
 const stops=[['Main Gate',86.7,446,-.125],['Science Block stage',155,195,-Math.PI/2],['Science Block parking',139,223,-.95],['Approach road',84,300],['Admin Block',252,259,0],['Science Block',137,213,0],['Pentagon Building',76,-119],['Sports complex',416,-96],['Zee Blue',-69,-83,.88],['Pentagon courtyard',200,-4,0],['Boys hostel area',-16,-347,0],['West hostel',-134,-306,.25],['North road',65,-385],['Staff quarters',-194,30,0]]
 stops.forEach(([name],i)=>jump.add(new Option(name,String(i))))
 jump.insertBefore(new Option('Walk to a landmark…',''),jump.firstChild);jump.hidden=true;wrap.querySelector('nav').after(jump)
 wrap.insertAdjacentHTML('beforeend','<div class="venueShortcuts"><button>Walk to Main Gate</button><button>Visit stage</button><a href="/lineup">Full lineup ↗</a></div>')
 wrap.querySelectorAll('.venueShortcuts button').forEach((b,i)=>b.onclick=()=>{if(mode!=='walk')select('walk');jump.value=String(i);jump.onchange();surface.scrollIntoView({block:'center'})})
 jump.onchange=()=>{if(!jump.value)return;const [name,a,b]=stops[+jump.value];goThere(a,b,name)}
 function redraw(now=0){
 if((!gl&&!paper)||mode==='plan'||disposed)return
 const dt=Math.min(.055,(now-last)/1000);last=now;if(mode==='walk')autoStep(dt)
 if(keys.size){
 yaw+=dt*1.75*(+keys.has('left')-+keys.has('right'))
 const speed=+keys.has('up')-+keys.has('down')
 if(mode==='walk'){
 const a=T.MathUtils.clamp(x-Math.sin(yaw)*dt*speed*9,-825,825),b=T.MathUtils.clamp(z-Math.cos(yaw)*dt*speed*9,-625,625)
 if(!blocked(a,z))x=a
 if(!blocked(x,b))z=b
 }
 else dist=T.MathUtils.clamp(dist-dt*speed*900,220,3250)
 }
 const w=surface.clientWidth,h=surface.clientHeight
 if(!w||!h)return
 if(mode==='walk'){
 let nearest,range=Infinity
 for(const entry of labels){
 const d=Math.hypot(x-entry.p.x,z-entry.p.z)
 if(d<range){nearest=entry;range=d}
 }
 if(nearest&&range<100){
 const caption=nearest.el.textContent+' · '+Math.round(range*1.11)+' m'
 if(hud.textContent!==caption)hud.textContent=caption
 hud.hidden=false
 }else hud.hidden=true
 }else hud.hidden=true
 if(gl){if(gl.domElement.clientWidth!==w||gl.domElement.clientHeight!==h||gl.domElement.width!==Math.floor(w*gl.getPixelRatio())||gl.domElement.height!==Math.floor(h*gl.getPixelRatio()))gl.setSize(w,h,false);cam.aspect=w/h;cam.near=mode==='walk'?.07:Math.max(.5,dist/100);cam.updateProjectionMatrix()
 if(trace)trace.scale.y=mode==='walk'?.14:1
 if(trace)trace.position.y=mode==='walk'?.27:0
 if(gpsMarker)gpsMarker.visible=!!trace&&mode==='orbit'
 visitor.visible=mode==='walk';if(visitor.visible)follow(dt)
 else{cam.position.setFromSphericalCoords(dist,Math.PI/2-pitch,yaw);cam.position.add(aim);cam.lookAt(aim)}
 showLights(now);gl.render(world,cam)}
 const project=paper&&paintPlan(w,h)
 const used=[]
 for(const {el,p} of labels){
 const v=p.clone()
 if(!paper&&mode==='walk'){v.y=el.textContent==='Main Gate'?15:el.textContent==='Science Block stage'?12:Math.max(10,...terrain.filter(t=>t.wall&&p.x>=t.minX-10&&p.x<=t.maxX+10&&p.z>=t.minZ-10&&p.z<=t.maxZ+10).map(t=>t.height+3));if(el.textContent==='Campus approach road'||v.distanceTo(cam.position)>175){el.hidden=true;continue}}
 if(!paper)v.project(cam)
 const [a,b]=paper?project([p.x,p.z],mode==='walk'?3:12):[(1+v.x)*w/2,(1-v.y)*h/2]
 if(paper)v.z=0
 const half=Math.min(80,el.textContent.length*3.35+10)
 el.hidden=v.z>1||v.z< -1||a<half||a>w-half||b<16||b>h-86||used.some(([u,t])=>Math.abs(u-a)<148&&Math.abs(t-b)<33)
 if(!el.hidden){used.push([a,b]);el.style.left=a+'px';el.style.top=b+'px'}
 }
 }
 function queue(){if(!frame&&!disposed)frame=requestAnimationFrame(t=>{frame=0;redraw(t);if(keys.size||walkPath.length||(lighting&&gl&&mode!=="plan"&&!document.hidden&&surface.getBoundingClientRect().bottom>0&&surface.getBoundingClientRect().top<innerHeight))queue()})}
 function stop(){keys.clear();drag=null;touches.clear();tap=null;gesture=null}
 function select(next){
 wrap.parentNode.classList.toggle('immersive',next!=='plan');stop();cancelPath();mode=next;jump.hidden=mode!=='walk';jump.value='';pitch=mode==='walk'?.04:.84;aim.set(0,0,0);strideZoom=1;atlas.hidden=next!=='plan';surface.hidden=next==='plan'
 modes.forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode))
 status.textContent=mode==='walk'?'Tap ground or a name to walk. Drag to turn · Pinch to zoom. Simulation only.':mode==='plan'?'Pick endpoints or use GPS · Drag and pinch to explore. Routes are estimates.':'Drag to orbit · Tap to focus · Pinch to zoom. Illustrative heights and building details.'
 if(next==='plan'){window.dispatchEvent(new Event('resize'));return}
 if(!gl&&!paper){
 try{gl=new T.WebGLRenderer({antialias:innerWidth>760,alpha:true})}catch{paper=document.createElement('canvas');surface.prepend(paper)}
 if(gl){gl.setPixelRatio(Math.min(devicePixelRatio,1.25));surface.prepend(gl.domElement)}
 }
 if(paper)status.textContent=next==='walk'?'2D fallback · Tap to walk or use arrows.':'Drag to rotate · Hold ↑ or ↓ to zoom · Approximate buildings.';yaw=0;pitch=next==='walk'?.055:.96;dist=surface.clientWidth<600?2250:1580
 x=86.7;z=486;yaw=0;spawn()
 if(next==='orbit'){
 dist=surface.clientWidth<600?1280:1450;aim.set(10,0,-45)
 const path=atlas.route
 if(path?.length){const m=path[Math.floor(path.length/2)];aim.set(m[0]-810,0,m[1]-602);dist=Math.min(1670,Math.max(420,path.length*8))}
 }
 queue()
 }
 modes.forEach(b=>b.onclick=()=>{select(b.dataset.mode);if(!expanded)wrap.scrollIntoView({block:'start'})})
 const hud=document.createElement('div')
 hud.className='walkHUD';hud.hidden=true;surface.append(hud)
 const touches=new Map(),aim=new T.Vector3(),ray=new T.Raycaster(),floorPlane=new T.Plane(new T.Vector3(0,1,0),0)
let strideZoom=1,gesture,walkPath=[],tap,walkName=''
const targetMarker=add(new T.RingGeometry(1.4,2.1,32),0xff591b,0,.33,0)
targetMarker.rotation.x=-Math.PI/2;targetMarker.visible=false
function resetTouch(){
 const [a,b]=touches.values()
 gesture=a?{a,b,yaw,pitch,dist,zoom:strideZoom,aim:aim.clone()}:null
}
function cancelPath(){walkPath=[];targetMarker.visible=false}
function goThere(tx,tz,name='Selected point'){
 if(mode!=='walk')return
 cancelPath()
 const goal=[tx,tz]
 let closest=Infinity,landing
 for(let radius=0;radius<110&&!landing;radius+=2){
 for(let i=0;i<32;i++){
 const u=tx+radius*Math.sin(i*Math.PI/16),v=tz+radius*Math.cos(i*Math.PI/16)
 if(!blocked(u,v)&&Math.hypot(u-x,v-z)<closest){closest=Math.hypot(u-x,v-z);landing=[u,v]}
 }
 }
 if(!landing)return
 const [u,v]=landing
 const check=(a,b,c,d)=>{
 const n=Math.ceil(Math.hypot(c-a,d-b)/.72)
 for(let i=1;i<=n;i++)if(blocked(a+(c-a)*i/n,b+(d-b)*i/n))return false
 return true
 }
 if(check(x,z,u,v))walkPath=[landing]
 else{
 const heap=[],seen=new Map(),step=3
 function push(o){
 let i=heap.length;heap.push(o)
 while(i){let j=(i-1)>>1;if(heap[j].f<=o.f)break;heap[i]=heap[j];i=j}heap[i]=o
 }
 function pop(){
 const best=heap[0],tail=heap.pop()
 if(heap.length){let i=0;while(2*i+1<heap.length){let j=2*i+1;if(j+1<heap.length&&heap[j+1].f<heap[j].f)j++;if(heap[j].f>=tail.f)break;heap[i]=heap[j];i=j}heap[i]=tail}
 return best
 }
 push({a:x,b:z,g:0,f:0})
 let limit=16000
 while(heap.length&&limit--){
 const node=pop(),{a,b,g}=node
 if(Math.hypot(u-a,v-b)<6&&check(a,b,u,v)){
 walkPath=[landing];for(let n=node;n.prev;n=n.prev)walkPath.unshift([n.a,n.b]);break
 }
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
 if(!i&&!j)continue
 const c=a+i*step,d=b+j*step,key=Math.round(c)*4096+Math.round(d),cost=g+step*Math.hypot(i,j)
 if(Math.abs(c)>835||Math.abs(d)>630||(seen.get(key)??Infinity)<=cost||!check(a,b,c,d))continue
 seen.set(key,cost);push({a:c,b:d,g:cost,f:cost+1.22*Math.hypot(c-u,d-v),prev:node})
 }
 }
 }
 if(!walkPath.length){status.textContent='Path blocked. Try a nearby open area.';return}
 walkName=name;targetMarker.position.set(u,.38,v);targetMarker.visible=true
 status.textContent='Walking to '+name+' · Tap again to change course or use arrows to stop.'
 queue()
}
function autoStep(dt){
 if(keys.size){cancelPath();return}
 let budget=dt*(walkPath.length>18?29:13)
 while(walkPath.length&&budget>0){
 const [u,v]=walkPath[0],r=Math.hypot(u-x,v-z)
 yaw=Math.atan2(x-u,z-v)
 if(r<=budget){x=u;z=v;budget-=r;walkPath.shift()}
 else{x+=(u-x)*budget/r;z+=(v-z)*budget/r;budget=0}
 if(!walkPath.length){status.textContent=walkName+' · Tap another spot to walk.';targetMarker.visible=false}
 }
}
surface.onpointerdown=e=>{
 if(e.target.closest('button,.labels span'))return
 surface.setPointerCapture(e.pointerId)
 touches.set(e.pointerId,[e.clientX,e.clientY]);tap=touches.size===1?[e.clientX,e.clientY]:null;resetTouch()
}
surface.onpointermove=e=>{
 if(!touches.has(e.pointerId)||!gesture)return
 touches.set(e.pointerId,[e.clientX,e.clientY])
 const [a,b]=touches.values(),g=gesture
 if(tap&&Math.hypot(a[0]-tap[0],a[1]-tap[1])>6)tap=null
 if(b){
 const scale=Math.hypot(g.a[0]-g.b[0],g.a[1]-g.b[1])/Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]))
 if(mode==='walk')strideZoom=T.MathUtils.clamp(g.zoom*scale,.45,2.5)
 else{
 dist=T.MathUtils.clamp(g.dist*scale,55,3250)
 const k=dist/surface.clientHeight*.5,dx=(g.a[0]+g.b[0]-a[0]-b[0])*k,dz=(g.a[1]+g.b[1]-a[1]-b[1])*k
 aim.set(T.MathUtils.clamp(g.aim.x+dx*Math.cos(yaw)+dz*Math.sin(yaw),-810,810),0,T.MathUtils.clamp(g.aim.z-dx*Math.sin(yaw)+dz*Math.cos(yaw),-600,600))
 }
 }else if(!tap){
 yaw=g.yaw+(g.a[0]-a[0])*.008
 pitch=T.MathUtils.clamp(g.pitch+(a[1]-g.a[1])*.006,mode==='walk'?-.48:.16,1.5)
 }
 queue()
}
surface.onpointerup=surface.onpointercancel=e=>{
 if(!touches.has(e.pointerId))return
 if(e.type==='pointerup'&&tap){
 const r=surface.getBoundingClientRect(),u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height
 const pos=new T.Vector3()
 if(gl){
 ray.setFromCamera(new T.Vector2(u*2-1,1-v*2),cam)
 if(!ray.ray.intersectPlane(floorPlane,pos))pos.set(Infinity,0,0)
 }else{
 const k=mode==='walk'?5/strideZoom:Math.min(r.width/1550,r.height/955)*1850/dist
 const a=(u-.5)*r.width/k,b=(v-(mode==='walk'?.62:.5))*r.height/(.69*k)
 pos.set((mode==='walk'?x:aim.x)+a*Math.cos(yaw)+b*Math.sin(yaw),0,(mode==='walk'?z:aim.z)-a*Math.sin(yaw)+b*Math.cos(yaw))
 }
 if(Math.abs(pos.x)<835&&Math.abs(pos.z)<630){
 if(mode==='walk')goThere(pos.x,pos.z)
 else{aim.copy(pos);dist=Math.max(90,dist*.58);queue()}
 }
 }
 tap=null;touches.delete(e.pointerId);resetTouch()
}
surface.onwheel=e=>{e.preventDefault();const factor=Math.exp(e.deltaY*.001)
 if(mode==='walk')strideZoom=T.MathUtils.clamp(strideZoom*factor,.45,2.5)
 else dist=T.MathUtils.clamp(dist*factor,55,3250);queue()}
for(const {p,el} of labels){
 el.tabIndex=0;el.setAttribute('role','button')
 el.onclick=()=>{if(mode==='walk')goThere(p.x,p.z,el.textContent);else{aim.set(p.x,0,p.z);dist=240;queue()}}
 el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click()}}
}


 wrap.querySelectorAll('.pads button').forEach((b,i)=>{
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(['left','up','down','right'][i]);queue()}
 b.onlostpointercapture=b.onpointercancel=stop
 })
 function key(e){
 if(e.key==='Escape'&&expanded){expand();return}
 if(mode==='plan'||e.target.matches('input,textarea,select'))return
 const dir=({w:'up',a:'left',s:'down',d:'right',arrowup:'up',arrowdown:'down',arrowleft:'left',arrowright:'right'})[e.key.toLowerCase()]
 if(!dir)return
 e.preventDefault();keys[e.type==='keydown'?'add':'delete'](dir);queue()
 }
 function expand(){
 expanded=!expanded
 document.body.classList.toggle('bigAtlas',expanded);wrap.querySelector('.expandMap').textContent=expanded?'× Close':'Expand'
 window.dispatchEvent(new Event('resize'));queue()
 }
 wrap.querySelector('.expandMap').onclick=expand
 const observer=new ResizeObserver(queue);observer.observe(surface)
 addEventListener('keydown',key);addEventListener('keyup',key);addEventListener('blur',stop)
 atlas.lightingMode=night=>{
 mapSky.intensity=night?.95:2;mapSky.color.setHex(night?0x92acfa:0xfff3dd)
 sun.intensity=night?.8:2.25;sun.color.setHex(night?0x91adff:0xffdda0)
 if(mode!=='plan')queue()
 }
 atlas.lightingMode(!!atlas.closest('.afterDark'))
 select('plan')
 return ()=>{atlas.stopGPS?.();disposed=true;document.body.classList.remove('bigAtlas');stop();observer.disconnect();cancelAnimationFrame(frame);removeEventListener('keydown',key);removeEventListener('keyup',key);removeEventListener('blur',stop);gl?.setAnimationLoop(null);signTextures.forEach(t=>t.dispose());wash.dispose();visitor.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});model.children.forEach(o=>{o.geometry.dispose();if(!mats.has(o.material)&&!o.isInstancedMesh)o.material.dispose();if(o.isInstancedMesh){o.dispose();o.material.dispose()}});mats.forEach(m=>m.dispose());gl?.dispose()}
}
}
let disposeAtlas
function connectAtlas(){
 const atlas=document.querySelector('#navigator .atlas')
 if(atlas?.dataset.ready)return
 disposeAtlas?.();disposeAtlas=null
 if(atlas&&!document.querySelector('#page').hidden)disposeAtlas=campusExplorer(atlas)
}
new MutationObserver(()=>{if(document.querySelector('#page').hidden){disposeAtlas?.();disposeAtlas=null}else connectAtlas()}).observe(document.querySelector('#page'),{childList:true,attributes:true,attributeFilter:['hidden']})
connectAtlas()


// A front-facing cargo craft. Mirrored nacelles have independent rotor discs.
function courierArt(){
 const times=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
 const wing=`<path fill="url(#hard)" stroke="#191a20" stroke-width="4" d="M48 116L181 75L242 81L219 133L74 150Z"/>
 <path stroke="#080b0d" stroke-width="9" fill="none" d="M60 131L198 96M78 149Q146 166 207 114"/>
 <path stroke="#ed5420" stroke-width="4" d="M97 125L175 101"/>
 <g transform="translate(195 78) rotate(-7)">
 <path fill="url(#carbon)" d="M-100 0H99L78 37L53 50H-63L-89 30Z"/>
 <path fill="url(#hull)" d="M-105 0L105 -1L95 25L67 37H-65L-99 26Z"/>
 <path fill="#20242c" d="M-57 8H52L43 29H-46Z"/>
 ${times(8,i=>'<path stroke="#6c6a65" stroke-width="5" d="M'+(i*11-40)+' 12l-4 12"/>')}
 <ellipse rx="107" ry="34" fill="url(#hard)"/><ellipse rx="96" ry="28" fill="#151619" stroke="#ef6a30" stroke-width="3"/>
 <g transform="scale(1 .28)"><g class="fan">${times(6,i=>'<path transform="rotate('+i*60+')" fill="url(#blade)" d="M-7 4L-21-73L-8-91L11-86L7 0Z"/>')}</g></g>
 <ellipse rx="24" ry="11" fill="#080a0d"/><path d="M-15 0V-10L-9-16H9L15-10V0Z" fill="url(#hard)"/>
 <path fill="#f54b16" d="M74 24L95 16L91 26L72 32Z"/><path stroke="white" stroke-width="3" d="M76 26L90 21"/>
 </g>
 <path d="M66 144L95 178L108 213H143" fill="none" stroke="#0f1013" stroke-width="11"/>
 <path d="M71 144L100 178L110 209H140" fill="none" stroke="#a89980" stroke-width="3"/>
 <rect x="102" y="207" width="48" height="10" rx="4" fill="url(#carbon)"/>
 <path fill="url(#hull)" stroke="#23252a" stroke-width="3" d="M58 83L102 85L124 106L111 147L67 165Z"/>
 <path fill="#17191c" d="M94 99L115 107L106 134L90 142Z"/>
 <path stroke="#fff4bd" stroke-width="5" d="M97 109L108 112"/>
 <path d="M56 161L60 193" stroke="#14151a" stroke-width="9"/>
 <circle cx="60" cy="193" r="9" fill="#da4c16" stroke="#212227" stroke-width="4"/>`
 return `<svg class="airframe" viewBox="-320 0 640 230" aria-hidden="true">
 <defs>
 <linearGradient id="hard" x2="0" y2="1"><stop stop-color="#fffef2"/><stop offset=".28" stop-color="#bdbab0"/><stop offset=".5" stop-color="#ece3cc"/><stop offset=".55" stop-color="#7d7a73"/><stop offset="1" stop-color="#3b4044"/></linearGradient>
 <linearGradient id="carbon" x2=".2" y2="1"><stop stop-color="#65676b"/><stop offset=".34" stop-color="#242631"/><stop offset=".79" stop-color="#101015"/><stop offset="1" stop-color="#3a393e"/></linearGradient>
 <linearGradient id="hull" x2=".15" y2="1"><stop stop-color="#ffca80"/><stop offset=".22" stop-color="#ff7735"/><stop offset=".55" stop-color="#f64a16"/><stop offset="1" stop-color="#7f1a0a"/></linearGradient>
 <linearGradient id="blade"><stop stop-color="#fef8ea"/><stop offset=".9" stop-color="#777e85"/></linearGradient>
 <radialGradient id="optic" cx=".35" cy=".27"><stop stop-color="#faffff"/><stop offset=".13" stop-color="#90fcff"/><stop offset=".42" stop-color="#1d727d"/><stop offset=".81" stop-color="#101924"/><stop offset="1" stop-color="#031115"/></radialGradient>
 </defs>
 <path d="M-44 76L-60 9M55 76L66 29" stroke="#191b1e" stroke-width="5"/>
 <circle cx="-60" cy="9" r="5" fill="#ff5421"/>
 ${wing}<g transform="scale(-1 1)">${wing}</g>
 <path fill="url(#carbon)" stroke="#171414" stroke-width="4" d="M-85 101L-45 65H45L85 101L70 160L43 188H-43L-70 160Z"/>
 <path d="M-87 109L-76 81L-48 56H48L76 81L87 109L49 99H-49Z" fill="url(#hard)"/>
 <path d="M-42 57H42L55 80L50 105H-50L-55 80Z" fill="url(#hull)"/>
 <path d="M-31 57L-42 81H42L31 57Z" fill="#292a2c"/>
 <text y="75" text-anchor="middle" fill="#f5efe1" font-family="monospace" font-size="14" font-weight="bold">GY-27</text>
 <rect x="-72" y="98" width="144" height="55" rx="21" fill="url(#carbon)" stroke="#101216" stroke-width="4"/>
 ${[-1,1].map(s=>'<g transform="scale('+s+' 1)"><path stroke="#ff4b20" stroke-width="11" d="M37 121H59"/><path stroke="#fffad8" stroke-width="4" d="M37 120H59"/><circle cx="57" cy="137" r="3" fill="#888582"/></g>').join('')}
 <g class="optic"><circle cy="135" r="37" fill="url(#hard)"/><circle cy="135" r="31" fill="#10141a" stroke="#3a3936" stroke-width="3"/><circle cy="135" r="23" fill="url(#optic)" stroke="#56cee1"/><circle cy="135" r="11" fill="#020b11"/><ellipse cx="-7" cy="124" rx="8" ry="4" fill="#fff" opacity=".76"/></g>
 <path stroke="#f85c22" stroke-width="5" d="M-23 179H23"/>
 </svg>`
}

// Each set has a distinct procedural stage visual. Stop drawing when collapsed.
function shows(){
 const root=document.querySelector('.nightIndex')
 if(!root||root.dataset.bound)return
 root.dataset.bound='1'
 const sets=[...root.querySelectorAll('.nightSet')]
 sets.forEach((entry,i)=>{
 entry.ontoggle=()=>{
 if(!entry.open)return
 for(const other of sets)if(entry!==other)other.open=false
 }
 const c=entry.querySelector('canvas');if(!c)return
 c.width=960;c.height=490
 const ctx=c.getContext('2d'),tone=[18,198,318][i%3]
 let raf,last=0
 function paint(t){
 if(!c.isConnected||!entry.open)return
 if(!still)raf=requestAnimationFrame(paint)
 if(!still&&t-last<45)return
 last=t;const time=still?0:t*.0005
 ctx.fillStyle='#09080b';ctx.fillRect(0,0,960,490)
 ctx.save();ctx.translate(480,245);ctx.globalCompositeOperation='lighter'
 for(let k=0;k<71;k++){
 const f=k/71
 ctx.beginPath()
 for(let b=0;b<=280;b++){
 const a=b*Math.PI/140
 const r=136+66*Math.cos(a*(i%4+2)+time+f*4)+27*Math.sin(a*7+time-f*3)
 const x=r*Math.cos(a)*(1.36+f*.65),y=r*Math.sin(a)*.91
 ctx.lineTo(x,y)
 }
 ctx.strokeStyle='hsla('+(tone+32*f)+',98%,'+(50+25*f)+'%,.39)'
 ctx.stroke()
 }
 ctx.restore()
 }
 const observer=new IntersectionObserver(([e])=>{
 cancelAnimationFrame(raf)
 if(e.isIntersecting)paint(performance.now())
 })
 observer.observe(c)
 entry.addEventListener('toggle',()=>{cancelAnimationFrame(raf);if(entry.open)paint(performance.now())})
 root.addEventListener('offstage',()=>{observer.disconnect();cancelAnimationFrame(raf)})
 })
}
let activeBill
const watchStage=()=>{
 if(activeBill&&(!activeBill.isConnected||document.querySelector('#page').hidden)){
 activeBill.dispatchEvent(new Event('offstage'));activeBill=null
 }
 if(!document.querySelector('#page').hidden){activeBill=document.querySelector('.nightIndex');shows()}
}
new MutationObserver(watchStage).observe(document.querySelector('#page'),{childList:true,attributes:true,attributeFilter:['hidden']})
watchStage()
;;(()=>{
const q=s=>document.querySelector(s),menu=q('#menu'),page=q('#page'),home=q('#journey')
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const svg=(box,content)=>'<svg aria-hidden="true" viewBox="'+box+'" xmlns="http://www.w3.org/2000/svg">'+content+'</svg>'
const wheels=repeat(2,i=>'<g transform="translate('+(i?610:175)+' 209)"><circle r="76" fill="#090b11" stroke="#48474a" stroke-width="5"/><circle r="54" fill="#202228" stroke="#ede5cd" stroke-width="4"/><g class="rim">'+repeat(10,j=>'<path transform="rotate('+j*36+')" fill="#b3b2ae" d="M-6 1L-3-52L11-47L5-10Z"/>')+'</g><circle r="15" fill="#15141a" stroke="#ff5227" stroke-width="5"/></g>')
const racer=svg('0 0 800 300',`<ellipse cx="396" cy="260" rx="390" ry="24" opacity=".35"/><path fill="#151519" d="M26 46H168L146 65H100L147 131H101L69 64H16Z"/><path fill="#ff5828" stroke="#17161c" stroke-width="5" d="M28 155L74 105L241 83Q329 13 446 50L554 108L718 143L777 187L767 222L22 224Z"/><path fill="#ffbc76" d="M34 150L90 111L246 89L549 114L715 146L451 126Z"/><path fill="#171a24" d="M261 88Q344 31 441 56L531 108L391 102L381 57L369 102Z"/><path fill="#596572" d="M405 57L441 60L513 102L458 96Z"/><path fill="#982b22" d="M31 180L278 161L323 205L526 137L738 171L764 214H28Z"/><path fill="#14151c" d="M5 219H784L798 233H9ZM266 152L352 140L293 192Z"/><path fill="#fff6ce" d="M661 149L728 156L760 183L707 175Z"/><path fill="#ffefcb" d="M370 136H427L422 157L385 176L383 184H417L414 196H362L367 168L404 150H366ZM433 136H487L482 149L443 196H422L462 149H431Z"/>${wheels}`)
function landscape(){
 let skyline=repeat(50,i=>{let x=i*25,h=16+Math.floor(7+6*Math.sin(i*3.8)+5*Math.cos(i*.75))*9;return '<g transform="translate('+x+' '+(354-h)+')"><path fill="#252339" d="M0 0h18v-8h6v8h8v'+h+'H0Z"/>'+repeat(Math.floor(h/17),j=>'<path stroke="'+((j+i)%3?'#646182':'#ffa97a')+'" stroke-width="4" d="M3 '+(j*16+6)+'h6m5 0h4"/>')+'</g>'})
 return svg('0 0 1200 500',`<rect width="1200" height="500" fill="#151421"/>${repeat(110,i=>'<rect x="'+i*397%1200+'" y="'+i*i*17%240+'" width="3" height="3" fill="#fff3d5"/>')}<circle cx="826" cy="210" r="164" fill="#ff7348"/>${repeat(13,i=>'<rect x="660" y="'+(156+i*16)+'" width="332" height="'+(1+i)+'" fill="#151421"/>')}${skyline}<path fill="#111018" d="M0 345H1200V500H0Z"/><g stroke="#655977" fill="none">${repeat(28,i=>'<path d="M720 345L'+(i*110-800)+' 500"/>')}${repeat(10,i=>'<path d="M0 '+(346+i*i*1.8)+'h1200"/>')}</g><path stroke="#ff9963" stroke-width="4" d="M0 344H1200"/></svg>`)
}
const race=()=>'<div class="skyRun">'+landscape()+'<div class="speedster">'+racer+'</div><strong>Solar Rush</strong><span>Enter race ↗</span></div>'
let pending=false
function draw(){
 pending=false
 for(const el of document.querySelectorAll('.raceStrip,footer.horizon')){
 const box=el.getBoundingClientRect()
 if(box.bottom<0)continue
 el.style.setProperty('--arrival',Math.max(0,Math.min(1,(innerHeight-box.top)/(innerHeight*(el.matches('.raceStrip')?.42:.88)))))
 }
}
function scheduleDraw(){if(!pending){pending=true;requestAnimationFrame(draw)}}
function decorate(){
 const strip=q('.raceStrip')
 if(strip&&!strip.querySelector('.skyRun'))strip.innerHTML=race()

 scheduleDraw()
}
new MutationObserver(decorate).observe(page,{childList:true,attributes:true,attributeFilter:['hidden']})
addEventListener('scroll',scheduleDraw,{passive:true});addEventListener('resize',scheduleDraw);addEventListener('festival:navigate',decorate)
decorate()
})()


;// The section owns enough normal document travel for one beat per artist.
// All offsets are absolute so the same scroll position always shows the same frame.
;(()=>{
const section=document.querySelector('#proshows'), stage=section.querySelector('.soundstage')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const pad=n=>String(n).padStart(2,'0')
const clamp=x=>Math.min(1,Math.max(0,x))
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)}
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
function speaker(){
 const cone=`<div class="woofer"><div class="driver"></div>${repeat(8,i=>'<i style="--a:'+i*45+'deg"></i>')}</div>`
 return `<div class="speakerCase"><div class="horn"><i></i></div>${cone}<span class="ampLabel">G / 27</span>${cone}<div class="powerBank">${'<b></b>'.repeat(5)}</div></div>`
}
stage.innerHTML=`<div class="stageAir" aria-hidden="true"></div>
<div class="traces" aria-hidden="true"></div>
<div class="spotBar" aria-hidden="true">${repeat(6,i=>'<div class="lamp" style="left:'+(5+i*18)+'%"><i></i></div>')}</div>
<div class="rigL" aria-hidden="true">${speaker()}</div><div class="rigR" aria-hidden="true">${speaker()}</div>
<div class="gigPosters"></div>
<div class="proMark" aria-hidden="true">PROSHOWS</div>
<div class="stageNames"></div>
<div class="gigRail"><div class="gigSteps"></div><a href="/lineup">Full lineup ↗</a></div>`
const one=s=>stage.querySelector(s)
const air=one('.stageAir'),traces=one('.traces'),posters=one('.gigPosters'),names=one('.stageNames'),steps=one('.gigSteps')
const lights=[...stage.querySelectorAll('.lamp i')],speakers=[one('.rigL'),one('.rigR')]
const tones=['255,78,24','60,137,255','215,57,255']
let parts=[],signature='',pending=0,selected=-1
function go(i){
 const top=section.getBoundingClientRect().top+scrollY
 const distance=section.offsetHeight-stage.offsetHeight
 const target=parts.length===1?0:(i+.22)/(parts.length-.56)
 window.scrollTo({top:top+target*distance,behavior:reduced.matches?'instant':'smooth'})
}
function create(){
 const acts=window.gyanithActs||[]
 const key=JSON.stringify(acts)
 if(signature===key)return
 signature=key
 for(const group of [posters,names,steps])group.replaceChildren()
 selected=-1
 parts=(acts.length?acts:[{title:'Coming soon',demo:-1}]).map((act,i)=>{
  const poster=document.createElement('div')
  poster.className='gigPrint'
  poster.setAttribute('aria-hidden','true')
  poster.innerHTML='<div class="ink"><div class="stageStock"></div></div><div class="tape"></div><div class="printRail">GYANITH ✦ 2027 &nbsp; / &nbsp; '+pad(i+1)+'</div>'
  const ink=poster.querySelector('.ink')
  if(act.demo>=0){
   const pic=document.createElement('div');pic.className='demoPortrait'
   pic.style.backgroundPosition=(act.demo%3)*50+'% 50%'
   ink.append(pic)
  }else if(act.image&&!act.hidden){
   ink.insertAdjacentHTML('beforeend',act.image)
   const img=ink.querySelector('img')
   if(img){
    img.alt=''
    img.onload=()=>{
     if(img.naturalWidth/img.naturalHeight>.95){
      img.classList.add('panorama')
      const backdrop=ink.querySelector('.stageStock')
      backdrop.style.backgroundImage='url('+JSON.stringify(img.currentSrc||img.src)+')'
      backdrop.classList.add('washPhoto')
     }
     img.classList.add('developed')
    }
    if(img.complete&&img.naturalWidth)img.onload()
   }
  }
  posters.append(poster)
  const copy=document.createElement('div');copy.className='actTitle'
  const name=document.createElement('h2')
  name.textContent=act.hidden?'To be revealed':act.title
  copy.append(name);names.append(copy)
  const step=document.createElement('button');step.type='button'
  step.setAttribute('aria-label','Show '+name.textContent)
  step.textContent=pad(i+1);step.onclick=()=>go(i);steps.append(step)
  return {poster,ink,copy,name,step}
 })
 steps.hidden=parts.length<2
 section.style.setProperty('--travel',(reduced.matches&&parts.length===1?0:Math.max(60,Math.round((parts.length-.56)*97)))+'svh')
 window.loadProgrammeArt()
 fit();queue()
}
function fit(){
 if(!stage.clientWidth)return
 const w=stage.clientWidth,h=stage.clientHeight
 for(const {copy,name} of parts){
  const hidden=copy.hidden;copy.hidden=false;name.style.whiteSpace="nowrap"
  let size=Math.min(w*.217,h*.227)
  name.style.fontSize=size+'px'
  const ratio=Math.min(1,(w*.91)/Math.max(1,name.scrollWidth))
  if(size*ratio<Math.min(44,w*.082)){
   name.style.whiteSpace='normal'
   name.style.fontSize=Math.min(44,w*.082)+'px'
   if(name.offsetHeight>h*.21)name.style.fontSize=Math.max(14,Math.min(44,w*.082)*h*.21/name.offsetHeight)+'px'
  }else{
   name.style.whiteSpace='nowrap'
   name.style.fontSize=(size*ratio*.989)+'px'
  }
  copy.hidden=hidden
 }
}
function paint(){
 pending=0
 if(!parts.length||!stage.offsetHeight)return
 const box=section.getBoundingClientRect(),h=stage.offsetHeight
 if(box.top>innerHeight||box.bottom<0)return
 const t=clamp(-box.top/Math.max(1,box.height-h))
 const entering=reduced.matches?1:smooth(1-Math.max(0,box.top)/h)
 const leaving=reduced.matches?0:smooth(1-box.bottom/h)
 const f=parts.length===1?0:clamp((t*(parts.length-.56)-.22)/(parts.length-1))*(parts.length-1)
 const current=Math.min(parts.length-1,Math.round(f))
 if(current!==selected){
  selected=current;window.selectHeadliner(current)
  parts.forEach(({step,copy},i)=>{
   step.setAttribute('aria-pressed',String(i===current))
   copy.setAttribute('aria-hidden',String(i!==current))
  })
  if(steps.scrollWidth>steps.clientWidth)steps.scrollLeft=parts[current].step.offsetLeft-steps.clientWidth/2
  traces.textContent=parts[current].name.textContent
  stage.style.setProperty('--wash',tones[current%tones.length])
 }
 if(reduced.matches){
  parts.forEach(({poster,copy},i)=>poster.hidden=copy.hidden=i!==current)
  return
 }
 const motion=t*Math.max(1,parts.length)*Math.PI*2
 const swing=Math.sin(motion)
 const out=1-entering+leaving
 const beat=Math.sin(motion*2)
 stage.style.setProperty('--hit',(1+beat*.045).toFixed(3))
 stage.style.setProperty('--rise',entering.toFixed(3))
 traces.style.transform='translate3d('+(-50-swing*7)+'%,-50%,0) skew(-7deg)'
 air.style.transform='scale('+(1.14+beat*.04)+') translateX('+(swing*3)+'%)'
 lights.forEach((beam,i)=>beam.style.transform='rotate('+((i>2?1:-1)*15+25*Math.sin(motion*.7+i*1.7)+out*45)+'deg)')
 speakers.forEach((side,i)=>{
  const s=i?1:-1
  side.style.transform='translate3d('+(s*(out*180+beat*4))+'%,'+(out*42+s*swing*3)+'%,0) rotateY('+(-s*27)+'deg) rotateZ('+(s*(10+out*34+swing*2))+'deg)'
 })
 for(const [i,{poster,ink,copy}] of parts.entries()){
  const d=f-i,side=i%2?-1:1
  const before=smooth((-d-.13)/.76),after=smooth((d-.15)/.70)
  const y=before-after+1-entering-leaving
  poster.hidden=Math.abs(d)>=.95;copy.hidden=i!==current
  if(poster.hidden)continue
  poster.style.zIndex=String(i+1)
  poster.style.opacity=(1-smooth((Math.abs(d)-.2)/.6))*entering*(1-leaving)
  poster.style.transform='translate3d('+(d*-36)+'%,'+(d*-9+out*16)+'%,0) rotate('+(-8*d)+'deg) scale('+(1-Math.abs(d)*.14)+')'
  ink.style.transform='translateY('+(-d*5)+'%) scale('+(1.03+.12*Math.abs(d)+out*.23)+')'
  copy.style.opacity=clamp(1-(Math.abs(d)-.21)*3.7)*entering
  copy.style.transform='translate3d('+((before-after)*52)+'%,'+((before-after+out)*105)+'%,0) skew(-7deg) rotate(-4deg)'
 }
}
function queue(){if(!pending)pending=requestAnimationFrame(paint)}
function resize(){fit();queue()}
addEventListener('scroll',queue,{passive:true})
addEventListener('resize',resize)
addEventListener('concert:change',create)
new ResizeObserver(resize).observe(stage)
reduced.addEventListener?.('change',()=>{signature='';create()})
document.fonts.ready.then(resize)
create()
})()
;;(()=>{
const q=s=>document.querySelector(s),page=q('#page'),splash=q('#splash')
const reduce=matchMedia('(prefers-reduced-motion:reduce)')
const digits=i=>String(i).padStart(2,'0')
// Seven contours follow the original skyline wordmark and preserve the cutout above the beacon.
const outlines=[
'M128 12H25L5 32V80L25 100H128V55H69L80 67H114V88H31L19 76V37L31 25H115Z',
'M139 12H160L207 50L254 12H275L214 63V99H200V63Z',
'M256 100L331 10H343L418 100H399L337 26L275 100Z M315 74L337 56L359 74L337 68Z',
'M433 100V12H446L552 80V12H566V100H554L447 33V100Z',
'M593 12H607V100H593Z',
'M628 12H755L744 25H699V100H685V25H639Z',
'M773 12H787V50H869V12H883V100H869V63H787V100H773Z']
const mark=q('#splash h1 svg')
mark.innerHTML=`<defs>
 <linearGradient id="gyMetal" x1="0" x2="0" y1="0" y2="1">
 <stop stop-color="#fafaf6"/><stop offset=".22" stop-color="#e2e1d9"/><stop offset=".48" stop-color="#fffcef"/><stop offset=".51" stop-color="#bab9b4"/><stop offset=".64" stop-color="#d8d8d0"/><stop offset="1" stop-color="#fffffa"/>
 </linearGradient>
 <linearGradient id="gyGlint" gradientUnits="userSpaceOnUse" x1="-210" y1="0" x2="0" y2="68"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".44" stop-color="#fff" stop-opacity=".1"/><stop offset=".54" stop-color="#fff"/><stop offset=".7" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
 </defs>`+outlines.map((d,i)=>`<g class="metalLetter" style="--i:${i};--x:${(i-2)*48}px;--y:${i%2?24:-24}px"><g class="strike"><path class="depth" d="${d}" transform="translate(0 3)"/><path class="face" d="${d}"/><path class="reflection" d="${d}"/></g></g>`).join('')
if(!reduce.matches){
 const gradient=q('#gyGlint')
 function shine(){
  gradient.innerHTML='<animateTransform attributeName="gradientTransform" type="translate" values="0 0;1220 0;1220 0" keyTimes="0;.28;1" dur="8s" repeatCount="indefinite"/>'
  gradient.firstElementChild.beginElement?.()
 }
 window.addEventListener('lotusReady',shine)
 if(q('#intro').hidden)shine()
}
const sound=q('#sound'),track=document.createElement('audio')
track.preload='none';track.loop=true
track.src='/soundtrack.mp3'
track.id='festivalScore'
document.body.append(track)
const audioDock=q('#portAudio'),panel=audioDock.querySelector('.volumePanel'),range=panel.querySelector('input')
const speaker='<svg viewBox="0 0 24 24" aria-hidden="true" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-4v14l-5-4H3z"/>'
const silent=speaker+'<path d="m16 10 5 5m0-5-5 5"/></svg>'
const playingIcon=speaker+'<path d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/></svg>'
sound.replaceChildren()
let holdTimer,hideTimer,held=false,prevVolume=.65
track.volume=.65
function indicate(){
 const active=!track.paused&&track.volume>0
 sound.setAttribute('aria-label',active?'Mute':'Unmute')
 sound.setAttribute('aria-pressed',String(active))
 sound.innerHTML=active?playingIcon:silent
}
function expand(){clearTimeout(hideTimer);panel.hidden=false}
function collapse(when=260){clearTimeout(hideTimer);hideTimer=setTimeout(()=>panel.hidden=true,when)}
audioDock.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')expand()})
audioDock.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')collapse()})
sound.addEventListener('pointerdown',e=>{
 held=false
 if(e.pointerType!=='mouse')holdTimer=setTimeout(()=>{held=true;expand()},400)
})
for(const type of ['pointerup','pointercancel','pointerleave'])sound.addEventListener(type,()=>{clearTimeout(holdTimer);if(held)collapse(3800)})
sound.oncontextmenu=e=>e.preventDefault()
sound.onfocus=()=>{if(sound.matches(':focus-visible'))expand()}
audioDock.onfocusout=e=>{if(!audioDock.contains(e.relatedTarget))collapse()}
document.addEventListener('pointerdown',e=>{if(!audioDock.contains(e.target))collapse(0)})
audioDock.onkeydown=e=>{if(e.key==='Escape'){sound.focus();collapse(0)}}
range.onpointerdown=()=>clearTimeout(hideTimer)
range.onpointerup=e=>{if(e.pointerType!=='mouse')collapse(2800)}
range.oninput=()=>{
 track.volume=Number(range.value)/100
 if(track.volume)prevVolume=track.volume
 indicate()
}
sound.onclick=e=>{
 if(held&&e.detail!==0){held=false;return}
 held=false
 if(!track.paused&&track.volume>0){track.pause();return}
 if(!track.volume){track.volume=prevVolume;range.value=String(Math.round(prevVolume*100))}
 track.play().catch(indicate)
}
track.onplaying=track.onpause=track.onerror=indicate
indicate()
// Keep a pause control available outside the tour whenever music is playing.
const remote=document.createElement('button')
remote.className='muteScore';remote.hidden=true;remote.setAttribute('aria-label','Mute')
remote.innerHTML=playingIcon;remote.onclick=()=>track.pause();document.body.append(remote)
let visible=true
const syncRemote=()=>remote.hidden=visible||track.paused||!track.volume
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;syncRemote()}).observe(sound)
for(const name of ['playing','pause','volumechange'])track.addEventListener(name,syncRemote)

const hardware=(n)=>{
 const pic=document.createElement('i');pic.className='hardware';pic.setAttribute('aria-hidden','true')
 pic.style.setProperty('--col',n%4);pic.style.setProperty('--row',Math.floor(n/4));return pic
}
function objectFor(name,category){
 if(+category===2)return 10
 if(+category===3)return 11
 const matches=[/bot|line follow|rover/i,/code|codin|hack|program|algor/i,/ohm|meter|electr/i,/race|car|drift/i,/bridge|civil|structur/i,/synth|music|audio/i,/agent|processor|machine|\bai\b/i,/pcb|circuit/i,/5g|6g|telecom|satel/i,/digital twin|design|cad/i]
 const i=matches.findIndex(pattern=>pattern.test(name))
 return i<0?(+category===1?6:9):i
}
function addArt(host,idx){
 if(!host||host.querySelector('.hardware'))return
 host.append(hardware(idx))
}
const badge=q('header .brand svg').outerHTML.replace('<svg ','<svg class="gyStamp" aria-hidden="true" ')
function decorate(){
 if(page.hidden)return
 const crumb=page.querySelector(':scope>small')
 if(crumb&&!crumb.querySelector('.gyStamp'))crumb.insertAdjacentHTML('afterbegin',badge)
 for(const ticket of page.querySelectorAll('.ticket')){
 const art=ticket.querySelector('.window')
 if(!art||art.querySelector('img'))continue
 addArt(art,objectFor(ticket.querySelector('h3').textContent,ticket.dataset.sector))
 }
 page.querySelectorAll('.timeSlot').forEach(el=>addArt(el.children[1],objectFor(el.querySelector('h3').textContent,el.dataset.kind)))
 page.querySelectorAll('.plan').forEach((el,i)=>{
 if(!el.querySelector('.gyStamp'))el.insertAdjacentHTML('afterbegin',badge)
 })
 page.querySelectorAll('.teamGrid .portal').forEach(el=>{
 if(!el.querySelector('.gyStamp'))el.insertAdjacentHTML('beforeend',badge)
 })
 if(page.dataset.route==='map'){
 const select=page.querySelector('.exploreMap select')
 if(select)select.setAttribute('title','Choose a starting point')
 }
}
new MutationObserver(decorate).observe(page,{childList:true,attributes:true,attributeFilter:['hidden']})
decorate()
const story=q('#story'),walk=story.querySelector('.archiveWalk')
const screen=document.createElement('div')
screen.className='archiveFrames';screen.setAttribute('aria-hidden','true')
for(const year of ['23','26']){
 const frame=document.createElement('div'),image=document.createElement('img')
 image.src='/gallery'+year+'.jpg';image.alt='';image.loading='lazy'
 frame.append(image,'GYANITH  /  20'+year);screen.append(frame)
}
walk.append(screen)
const shell=document.createElement('div');shell.className='memoryApproach'
story.before(shell);shell.append(story)
let raf=0
function advance(){
 raf=0
 if(!shell.offsetHeight)return
 const rect={top:q('#proshows').getBoundingClientRect().bottom,height:shell.offsetHeight}
 rect.bottom=rect.top+rect.height
 if(rect.top>innerHeight||rect.bottom<0)return
 const progress=reduce.matches?.63:Math.max(0,Math.min(1,(innerHeight-rect.top)/(rect.height+innerHeight*.32)))
 const travel=progress*progress*(3-2*progress)
 walk.style.setProperty('--walk',travel);story.style.setProperty('--through',travel)
 screen.querySelectorAll('div').forEach((el,i)=>{
 const side=i?1:-1,t=travel-(i?.18:.02)
 el.style.transform='translate3d('+side*(14+45*t)+'%, '+(-12+30*t)+'%,0) perspective(850px) rotateY('+(-side*(52-54*t))+'deg) rotate('+(side*(4+t*7))+'deg) scale('+(.42+t*1.01)+')'
 el.style.opacity=Math.min(1,Math.max(0,t*4))
 })
}
const schedule=()=>{if(!raf)raf=requestAnimationFrame(advance)}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);addEventListener('festival:navigate',schedule);advance()
})()

