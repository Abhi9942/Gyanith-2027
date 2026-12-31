import T from './three-170.js?v=summit16'
const V=(...a)=>new T.Vector3(...a),Z=V(0,0,1)
const clamp=x=>Math.max(0,Math.min(1,x))
const ease=x=>{x=clamp(x);return x*x*(3-2*x)}
const section=(v,a,b)=>ease((v-a)/(b-a))
const mix=(a,b,t)=>a+(b-a)*t
const rail=x=>{
 const u=section(x,13,101)
 return V(x,36+x*Math.tan(.105)-14*u,11.56+43*u)
}
function frame(x){
 const along=rail(x+.1).sub(rail(x-.1)).normalize()
 const side=Z.clone().cross(along).normalize()
 const up=along.clone().cross(side)
 return new T.Matrix4().makeBasis(along,side,up).setPosition(rail(x))
}
const stops=[0,10,1,12]
export function railIndex(i){return stops.indexOf(i)}
// Distance along the line and camera are functions of one continuous parameter.
// 0: title, 1: inside, 2: Nexus from the carriage, 3: bridge panorama.
function distance(s){return -10+9*section(s,0,.638)+4*section(s,1,2)+102*section(s,2,3)+69*clamp(s-3)**1.42}
export function railView(s){
 const phone=innerWidth<innerHeight,aspect=innerWidth/innerHeight
 const x=distance(s),m=frame(x)
 const local=(a,b,c)=>V(a,b,c).applyMatrix4(m)
 const inclined=(p,yaw,dip,deg)=>{
  const q=p.clone().add(V(Math.sin(yaw)*Math.cos(dip),Math.cos(yaw)*Math.cos(dip),-Math.sin(dip)).transformDirection(m).multiplyScalar(5))
  return [...p.toArray(),...q.toArray(),deg,s]
 }
 if(s<1){
  const initial=-Math.max(19,32/aspect)
  const points=[
   [0,initial,2.68,0,0,2.33,53],
   [0,-9,2.25,0,42,3,55],
   [0,4,1.94,-1,35,7.1,57],
   [-.8,14,5,-3.8,36,12.7,58],
   [-2.7,21,9.7,-5.7,35,12.95,57],
   [-3.55,26.8,12.36,-4.26,35.4,12.98,56],
   [-3.87,31.2,12.95,-4.34,35.6,12.98,57]
  ]
  if(s<.6){
   const k=s*10,j=Math.floor(k),u=k-j
   const p=points[j],q=points[j+1],a=points[Math.max(0,j-1)],b=points[Math.min(6,j+2)]
   return [...p.map((v,i)=>
    v+.5*u*((q[i]-a[i])+u*((2*a[i]-5*v+4*q[i]-b[i])+u*(3*(v-q[i])+b[i]-a[i])))),s]
  }
  const u=clamp((s-.60)/.4),v=section(s,.749,1)
  const p=local(-3.32+.164*v,-4.39+3.93*(1-(1-u)**1.6),1.416+.019*v)
  const joined=inclined(p,1.024*v,-.022*v,57+v*(phone?78:53.2)-57*v)
  const blend=section(s,.60,.636)
  const last=points[6]
  return [...joined.slice(0,7).map((num,i)=>mix(last[i]+(i===1?(s-.6)*42:0),num,blend)),s]
 }
 const a=section(s,1,2),b=section(s,2,3),tunnel=section(s,3.02,3.54)
 const pos=local(-3.156*(1-a),-.46+1.17*section(s,1.12,2)+.643*b-.65*tunnel,1.435+.087*a-.059*b)
 const end=2*Math.atan(1.025/aspect)*180/Math.PI
 return inclined(pos,1.024*(1-a)+.038*a+.116*b+.23*tunnel,-.022+.208*a+.432*b-.56*tunnel,mix(mix(mix(phone?78:53.2,phone?69:43,a),Math.min(139,Math.max(49,end)),b),phone?73:55,tunnel))
}
const vertex=`
attribute float kind;
attribute vec3 tint;
attribute vec3 params;
varying vec3 p,n,c,m,v;
void main(){
 p=position;n=normalize(normal);c=tint;m=params;
 vec3 world=(modelMatrix*vec4(p,1.)).xyz;
 v=(cameraPosition-world)*mat3(modelMatrix);
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`
const fragment=`
varying vec3 p,n,c,m,v;
uniform sampler2D grit;
uniform float clock;
uniform float glass;
float gauss(float a,float w){return exp(-a*a/(w*w));}
void main(){
 vec3 N=normalize(n),eye=normalize(v),r=reflect(-eye,N);
 if(dot(N,eye)<0.)N=-N;
 float f=pow(1.-max(0.,dot(eye,N)),4.);
 vec3 cold=vec3(.63,.83,1.),amber=vec3(1.,.56,.21);
 vec2 uv=abs(N.z)>.6?p.xy:vec2(abs(N.x)>.65?p.y:p.x,p.z);
 float grain=texture2D(grit,uv*.28).r;
 float dist=length(v),side=abs(p.y);
 float top=clamp(p.z/2.44,0.,1.);
 float window=gauss(p.z-1.45,.68)*smoothstep(.13,1.6,side);
 float strip=gauss(side-.7,.33);
 float rim=gauss(side-1.08,.3);
 float breeze=.92+.08*sin(clock*2.3+p.x*.94);
 vec3 key=cold*(.36+.54*max(0.,N.z)+.13*top)+vec3(.22,.55,1.)*window*breeze*.54;
 key+=amber*(.45*rim*pow(top,3.)+gauss(p.z-.13,.21)*rim*.6);
 vec3 refl=cold*(.07+.23*max(r.z,0.)+.19*abs(r.y));
 float dy=(2.39-p.z)/max(.02,r.z);
 float hit=abs(p.y+r.y*dy);
 float rough=m.y;
 if(r.z>0.)refl+=cold*(1.7*gauss(hit-.69,.04+rough*.4)+.33*gauss(hit-.69,.4))+amber*gauss(hit-1.1,.02+.13*rough);
 if(r.z<0.)refl+=amber*.42*gauss(abs(p.y-r.y*p.z/r.z)-1.,.11);
 if(glass>.5){
  float shine=gauss(hit-.7,.028)+.6*gauss(hit-1.12,.025);
  float fleck=smoothstep(.78,.99,texture2D(grit,uv*1.36).r);
  gl_FragColor=vec4(refl+.07*cold+fleck*.3,.045+f*.49+.11*shine+.5*fleck);return;
 }
 vec3 base=pow(max(c,vec3(0.)),vec3(.476));
 float ao=.66+.34*smoothstep(0.,.33,p.z);
 ao*=1.-.36*gauss(side-1.43,.15)*gauss(p.z-.5,.27);
 vec3 col=base*key*ao*(.91+.18*grain);
 col+=refl*(.07+.27*f)*(1.-rough);
 col=mix(col,base*(.21+refl*.91),m.x);
 if(m.z>0.)col=base*(.89+.13*m.z);
 if(p.z<.012&&p.z>=-.015)col+=cold*strip*.10+amber*rim*.112;
 col=mix(col,vec3(.245,.365,.52),smoothstep(6.,155.,dist)*.7);
 gl_FragColor=vec4(col,1.);
}`
export function createRail(scene,objects,stone,glow){
 const coach=new T.Group();scene.add(coach);coach.matrixAutoUpdate=false
 const clock={value:0}
 coach.visible=false
 async function install(bytes){
 const start=performance.now()
 const view=new DataView(bytes);let offset=0
 function read(){const n=view.getUint32(offset,true);offset+=4;return n}
 const len=read(),mats=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,offset,len)));offset+=len
 const params=mats.map(m=>m.slice(2))
 for(let k=0;k<2;k++){
  const n=read(),count=read()
  const g=new T.BufferGeometry(),a=new Float32Array(bytes,offset,n*7);offset+=n*28
  const data=new T.InterleavedBuffer(a,7),rgb=new Float32Array(n*3),prm=new Float32Array(n*3)
  for(let j=0;j<n;j++){
   const id=a[j*7+6];rgb.set(mats[id][1],j*3);prm.set(params[id],j*3)
   if(j&&j%32768===0)await new Promise(resolve=>setTimeout(resolve,0))
  }
  g.setAttribute('position',new T.InterleavedBufferAttribute(data,3,0));g.setAttribute('normal',new T.InterleavedBufferAttribute(data,3,3))
  g.setAttribute('tint',new T.BufferAttribute(rgb,3));g.setAttribute('params',new T.BufferAttribute(prm,3))
  g.setIndex(new T.BufferAttribute(new Uint32Array(bytes,offset,count),1));offset+=count*4
  const material=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,uniforms:{grit:{value:stone},clock,glass:{value:k}},side:T.DoubleSide,transparent:!!k,depthWrite:!k})
  const shell=new T.Mesh(g,material);shell.name=k?'Saloon glazing':'Gyanith Express';coach.add(shell)
 }
 coach.visible=true
 performance.measure('Gyanith train setup including yields',{start})
 }
 const cube=new T.BoxGeometry(),palette=new Map()
 function paint(c){
  if(!palette.has(c))palette.set(c,new T.MeshBasicMaterial({color:new T.Color(c).convertLinearToSRGB()}))
  return palette.get(c)
 }
 function box(parent,p,size,c){
  const o=new T.Mesh(cube,paint(c));o.position.set(...p);o.scale.set(...size);parent.add(o);return o
 }
 // Flush trim, destination lettering and the near-side split doors share the train transform.
 const destination=document.createElement('canvas');destination.width=1024;destination.height=126
 const painter=destination.getContext('2d')
 painter.fillStyle='#081420';painter.fillRect(0,0,1024,126)
 painter.font='700 68px Arial';painter.fillStyle='#ffbe75';painter.fillText('G  27    /    NEXUS',42,90,662)
 painter.fillStyle='#81edda';painter.fillText('01',864,90)
 const line=new T.Mesh(new T.PlaneGeometry(2.39,.292),new T.MeshBasicMaterial({map:new T.CanvasTexture(destination)}))
 line.rotation.x=Math.PI/2;line.position.set(-3.32,-1.587,2.27);coach.add(line)
 for(const sign of [-1,1]){
  for(const j of [-1,1]){
   const x=j<0?-8.208:4.854,l=j<0?7.55:14.22
   box(coach,[x,sign*1.602,.457],[l,.028,.062],0xf47237)
   box(coach,[x,sign*1.606,.534],[l,.028,.016],0xffcc8c)
  }
  box(coach,[sign*11.42,-1.57,1.27],[.19,.084,2.26],0x25354b)
 }
 const doors=[]
 for(const sign of [-1,1]){
  const d=new T.Group();coach.add(d);doors.push(d)
  box(d,[0,0,1.04],[1.075,.085,2.08],0x566578)
  box(d,[0,-.05,1.36],[.89,.027,1.12],0x071421)
  box(d,[0,-.07,1.36],[.8,.026,1.02],0x304352)
  box(d,[0,-.053,.53],[1.074,.028,.095],0xeb5823)
  box(d,[-sign*.51,-.06,1.04],[.052,.04,2.08],0x13161d)
  box(d,[0,-.074,1.93],[.8,.02,.022],0xffd390)
 }
 for(let j=-5;j<=5;j++)box(coach,[j*2,-1.49,-.12],[1.96,.18,.2],0x26313f)
 const spans=[]
 function beam(a,b,width,height,col){
  const axis=b.clone().sub(a),l=axis.length(),p=a.clone().lerp(b,.5)
  const mat=new T.Matrix4().compose(p,new T.Quaternion().setFromUnitVectors(V(1,0,0),axis.normalize()),V(l,width,height))
  spans.push([mat,new T.Color(col).convertLinearToSRGB()])
 }
 // The line follows the original viaduct and rises above the waterfront.
 for(let x=-147;x<192;x+=3){
  const a=rail(x),b=rail(x+3)
  const connect=(y,z,w,h,c)=>beam(a.clone().add(V(0,y,z)),b.clone().add(V(0,y,z)),w,h,c)
  connect(0,-1.03,4.45,.86,0x314050);connect(0,-.52,4.8,.21,0x748194)
  for(const sign of [-1,1]){
   connect(sign*2.24,-.82,.066,.044,0xffb45f)
   connect(sign*.85,-.32,.16,.19,0x526079)
   if(x<84||x>125)connect(sign*2.27,.06,.07,.063,0x8e9ca3)
   if(x<84||x>125)beam(a.clone().add(V(0,sign*2.27,-.55)),a.clone().add(V(0,sign*2.27,.06)),.085,.085,0x465768)
  }
  if((x+147)%21===0){
   beam(V(a.x,a.y,0),a.clone().add(V(0,0,-1)),1.63,1.48,0x394757)
   for(const sign of [-1,1]){
    beam(a.clone().add(V(0,0,-4.8)),a.clone().add(V(0,sign*1.9,-1.18)),.5,.5,0x667380)
    if(x>14&&x<123&&x!==105){
     const foot=a.clone().add(V(0,sign*2.43,-.53)),peak=foot.clone().add(V(0,0,5.4))
     beam(foot,peak,.16,.18,0x18212d)
     beam(foot.clone().add(V(-.088,0,0)),peak.clone().add(V(-.088,0,0)),.061,.046,0xffbb68)
    }
   }
  }
 }
 for(let x=32;x<191;x+=8){
  const y=68+.061*(x-70)+4*Math.sin(x*.051)
  for(const side of [-1,1]){
   const base=V(x,y+side*5.55,0),tip=base.clone().add(V(0,0,3.4))
   beam(base,tip,.11,.11,0x404e5a)
   const lamp=tip.clone().add(V(0,-side*.65,0))
   beam(tip,lamp,.12,.12,0x996c42)
   beam(lamp,lamp.clone().add(V(0,-side*.68,0)),.29,.2,0xffdb95)
   glow(lamp.x,lamp.y,lamp.z,4.3,0xffb557,.66)
  }
 }
// The bridge runs directly into a lined tunnel. Each rib is in track coordinates.
 const tunnel=new T.Group()
 tunnel.matrixAutoUpdate=false
 tunnel.matrix.copy(frame(123));tunnel.matrixWorldNeedsUpdate=true;scene.add(tunnel)
 const bore=new T.Mesh(new T.CylinderGeometry(4.55,4.55,110,56,1,true),new T.ShaderMaterial({
  side:T.DoubleSide,uniforms:{surface:{value:stone}},
  vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 v;uniform sampler2D surface;
   void main(){
    float d=v.y+55.,h=v.z;
    float u=atan(v.z,v.x)*4.55;
    float grain=texture2D(surface,vec2(d,u)*.17).x;
    float joint=abs(fract(d*.5)-.5);
    float seam=abs(fract(u*.75)-.5);
    float rib=smoothstep(.412,.46,joint);
    float lamp=abs(mod(d+3.0,6.)-3.);
    float row=abs(h-1.43);
    float glow=exp(-2.*lamp-1.2*row);
    vec3 c=vec3(.078,.121,.162)*(.53+.79*grain)*(.98-.48*rib-.32*step(.477,seam));
    c+=vec3(.96,.43,.132)*(glow+.83*(1.-smoothstep(.025,.055,row))*step(lamp,.53));
    c+=vec3(.21,.63,.99)*(.5*exp(-abs(h+1.52)*4.)+.5*step(abs(h+1.52),.034));
    c+=vec3(.22,.27,.33)*exp(-.67*d);
    c*=1.-smoothstep(27.,46.,d);
    gl_FragColor=vec4(c,1.);
   }`
 }))
 bore.rotation.z=-Math.PI/2;bore.position.set(55,0,1.4);tunnel.add(bore)
 for(let k=0;k<17;k++){
  const arch=new T.Mesh(new T.TorusGeometry(4.41,k===0?.29:.115,6,40),paint(k===0?0x283549:0x101722))
  arch.rotation.y=Math.PI/2;arch.position.set(k*2.9,0,1.4);tunnel.add(arch)
 }
 for(const z of [.15,.28,.38,2.34]){
  box(tunnel,[46,4.13,z],[92,.085,.056],0x172739)
 }
 for(let k=0;k<11;k++){
  const x=1+k*3.65
  box(tunnel,[x,4.16,1.67],[.19,.25,2.54],0x1a2739)
  box(tunnel,[x-.1,4.015,1.67],[.062,.045,2.24],k%3===0?0xffbd6b:0x72b9e4)
 }

 const bed=new T.InstancedMesh(cube,new T.MeshBasicMaterial(),spans.length)
 spans.forEach(([m,c],i)=>{bed.setMatrixAt(i,m);bed.setColorAt(i,c)});scene.add(bed)
 objects.Skyrail.visible=objects.Catenary.visible=false
 // Keep the original express cars coupled behind the detailed lead coach.
 const convoy=objects.Express
 // Follow the same grade as the leading car. Coordinates are world-baked at export.
 const pos=convoy.geometry.attributes.position,original=Array.from({length:pos.count},(_,i)=>V(pos.getX(i),pos.getY(i),pos.getZ(i)))
 let oldX=NaN
 convoy.frustumCulled=false
 const scratch=V(0,0,0)
 function couple(x){
  if(x===oldX)return;oldX=x
  const frames=new Map()
  for(let i=0;i<original.length;i++){
   const v=original[i],shift=v.x-41
   const bucket=Math.round(shift*2)
   if(!frames.has(bucket))frames.set(bucket,frame(x+bucket/2))
   const point=scratch.set(shift-bucket/2,v.y-36-v.x*Math.tan(.105),v.z-11.42).applyMatrix4(frames.get(bucket))
   pos.setXYZ(i,point.x,point.y,point.z)
  }
  pos.data.needsUpdate=true
 }
 const canvas=document.createElement('canvas');canvas.width=1152;canvas.height=144
 const ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas)
 const screen=new T.Mesh(new T.PlaneGeometry(.925,.116),new T.MeshBasicMaterial({map}))
 screen.rotation.order='ZXY';screen.rotation.set(Math.PI/2,0,-1.198,'ZXY')
 screen.position.set(-1.045-Math.sin(1.198)*.061,.175-Math.cos(1.198)*.061,2.053-.137);coach.add(screen)
 const images=new Map()
 let sig='',lastRead=0,loading=false,live=null
 async function refresh(){
  if(loading||new URLSearchParams(location.search).get('preview')==='1')return
  lastRead=performance.now();loading=true
  try{
   const r=await fetch('/api/events?view=train',{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(4500)})
   if(r.ok)live=(await r.json()).content.filter(e=>e.category===6&&['open','closed'].includes(e.state))
  }catch{}finally{loading=false}
 }
 if('BroadcastChannel' in window){
  const updates=new BroadcastChannel('gyanith-catalogue');updates.onmessage=()=>{lastRead=-1e6}
 }
 function display(t){
  const list=live||window.cityPartners?.()||[],i=Math.floor(t/3.2)%Math.max(1,list.length),s=list[i]
  const key=JSON.stringify([s,i]);if(key===sig)return;sig=key
  ctx.fillStyle='#061222';ctx.fillRect(0,0,1152,144);ctx.textBaseline='middle'
  ctx.fillStyle='#83eafa';ctx.font='700 39px Arial';ctx.fillText(s?'PARTNER':'ON BOARD',16,72)
  let left=286
  const url=s?.asset?'/images/'+encodeURIComponent(s.id)+'?v='+encodeURIComponent(s.asset):/^https:\/\//.test(s?.photo||'')?s.photo:null
  if(url&&!images.has(url)){
   const img=new Image();img.crossOrigin='anonymous';images.set(url,img);img.onload=()=>{sig=''};img.src=url
  }
  const img=images.get(url)
  if(img?.naturalWidth){
   const f=Math.min(216/img.width,104/img.height)
   ctx.fillStyle='#fff';ctx.fillRect(left-10,12,img.width*f+20,120);ctx.drawImage(img,left,72-img.height*f/2,img.width*f,img.height*f);left+=img.width*f+46
  }
  ctx.fillStyle='#fff2db';ctx.font='700 68px Arial';ctx.fillText(s?.title||'GYANITH   /   2027',left,72,1132-left);map.needsUpdate=true
 }
 for(const key of ['EVENTS','WORKSHOPS','GAMING'])objects[key].visible=false
 const labels=[]
 for(const [name,x,y,z,angle,col] of [['EVENTS',45,98,9.31,.28,'#ff9455'],['COMPETITIONS',107.6,124,9.32,-.36,'#6fdfff'],['GAMING',157.5,89.7,9.37,-.65,'#d798ff']]){
  const c=document.createElement('canvas');c.width=1024;c.height=144
  const ct=c.getContext('2d');ct.textAlign='center';ct.font='900 108px Arial';ct.fillStyle=col;ct.shadowColor=col;ct.shadowBlur=14;ct.fillText(name,512,108,980)
  const o=new T.Mesh(new T.PlaneGeometry(name.length>8?23:16,2.8),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}))
  o.position.set(x,y,z);o.rotation.set(Math.PI/2,0,angle,'ZXY');scene.add(o);labels.push(o)
 }
// The building links follow the actual meshes as the visitor looks around.
 const targets=['Grid','Forge','Pit'].map((name,i)=>{
  const nodes=[objects[name],objects['Detail '+name],objects['Screen '+name+'1'],objects['Screen '+name+'-1'],labels[i]].filter(Boolean)
  const corners=[]
  for(const o of nodes){
   o.updateWorldMatrix(true,false)
   const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox()
   const {min,max}=g.boundingBox
   for(const x of [min.x,max.x])for(const y of [min.y,max.y])for(const z of [Math.max(.35,min.z),max.z])
     corners.push(V(x,y,z).applyMatrix4(o.matrixWorld))
  }
  return {nodes,corners,sign:labels[i]}
 })
 const ray=new T.Raycaster(),all=targets.flatMap(g=>g.nodes)
 const pick=(x,y)=>{
  ray.setFromCamera({x:x*2-1,y:1-y*2},cameraRef)
  const hit=ray.intersectObjects(all,false)[0]
  if(hit)return targets.findIndex(g=>g.nodes.includes(hit.object))
  // Gaps between the glass panels and trusses belong to the same facade.
  let best=-1,score=Infinity
  targets.forEach(({corners,sign},i)=>{
   const v=corners.map(p=>p.clone().project(cameraRef))
   const xs=v.map(p=>(p.x+1)/2),ys=v.map(p=>(1-p.y)/2)
   if(x<Math.min(...xs)-.01||x>Math.max(...xs)+.01||y<Math.min(...ys)-.015||y>Math.max(...ys)+.015)return
   const c=sign.position.clone().project(cameraRef)
   const d=Math.hypot((x-(1+c.x)/2)*cameraRef.aspect,y-(1-c.y)/2)
   if(d<score){best=i;score=d}
  })
  return best
 }
 let cameraRef
 const surface=document.querySelector('#voyage')
 const hitArea=document.createElement('div')
 hitArea.id='districtSurface';hitArea.hidden=true
 hitArea.setAttribute('aria-hidden','true')
 hitArea.style.cssText='position:absolute;inset:0;z-index:3;pointer-events:auto;touch-action:pan-y'
 surface.append(hitArea)
 function at(e){
  const r=hitArea.getBoundingClientRect()
  return pick((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)
 }
 let press
 hitArea.addEventListener('pointerdown',e=>{press=[e.clientX,e.clientY]})
 hitArea.addEventListener('pointercancel',()=>{press=null})
 hitArea.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse')return
  const i=at(e)
  hitArea.style.cursor=i>=0?'pointer':''
  hitArea.title=['Events','Competitions','Gaming'][i]||''
  labels.forEach((o,k)=>o.scale.setScalar(k===i?1.075:1))
 })
 hitArea.addEventListener('pointerleave',()=>labels.forEach(o=>o.scale.setScalar(1)))
 hitArea.addEventListener('click',e=>{
  if(!press||Math.hypot(e.clientX-press[0],e.clientY-press[1])>9||hitArea.hidden||surface.classList.contains('travelling'))return
  const i=at(e);press=null
  if(i>=0)gyRoutes.go(['/events','/competitions','/gaming'][i])
 })

 const update=(s,t,camera)=>{
  cameraRef=camera
  hitArea.hidden=s!==3||surface.dataset.stop!=="12"||surface.classList.contains("travelling")
  clock.value=t
  const x=distance(s),matrix=frame(x)
  coach.matrix.copy(matrix);coach.matrixWorldNeedsUpdate=true
  const opening=section(s,.48,.68)*(1-section(s,.87,1))
  doors.forEach((d,j)=>d.position.set(-3.32+(j?1:-1)*(.54+1.065*opening),-1.658,.016))
  // The original rolling stock is already exported in world space.
  couple(x)
  labels.forEach(o=>o.visible=true)
  const onboard=s>.746
  if(s>.46&&s<1.84){
   if(performance.now()-lastRead>1900)refresh()
   display(t)
  }
  return onboard
 }
 update.install=install
 return update
}

