import T from './three-170.js?v=summit16'
import {world,districts} from './blocks.js?v=summit16'
const {sin,cos,PI,abs}=Math
const V=(...p)=>new T.Vector3(...p)
const color=new T.Color(),up=V(0,0,1),obj=new T.Object3D()
const dark=0x111922,steel=0x516479,porcelain=0xc7d5dc,amber=0xffaa44,ice=0x85efff
const coats=[0x263a54,0x974127,0x202437,0x344452,0x29292e,0x887666,0x2e5659,0x45434d]
const skin=[0xab6848,0x894f31,0x915938,0xbe7958]
export function streetLife(scene,glow){
 const pool=[]
 // Batch animated parts by primitive, including contact shadows.
 const solid=new T.MeshLambertMaterial()
 const lit=new T.MeshBasicMaterial()
 const sky=new T.HemisphereLight(0xa6cdff,0x4e3331,1.75)
 sky.position.set(0,0,1);scene.add(sky)
 const key=new T.DirectionalLight(0xffdbad,2.2)
 key.position.set(-15,-13,40);key.target.position.set(0,12,0)
 key.castShadow=true
 const mapSize=innerWidth<760?512:1024
 key.shadow.mapSize.set(mapSize,mapSize)
 Object.assign(key.shadow.camera,{left:-23,right:23,top:27,bottom:-27,near:1,far:85})
 key.shadow.camera.updateProjectionMatrix()
 key.shadow.normalBias=.035
 key.shadow.bias=-.00042
 key.shadow.intensity=.73
 scene.add(key,key.target)
 function batch(geo,material,count=3900){
  const b=new T.InstancedMesh(geo,material,count);b.frustumCulled=false;b.instanceMatrix.setUsage(T.DynamicDrawUsage);b.count=0;pool.push(b);scene.add(b);return b
 }
 const ball=batch(new T.SphereGeometry(1,10,7),solid)
 const cube=batch(new T.BoxGeometry(2,2,2),solid)
 const tube=batch(new T.CylinderGeometry(1,1,2,8).rotateX(PI/2),solid)
 for(const body of [ball,cube,tube])body.castShadow=body.receiveShadow=true
 const light=batch(new T.BoxGeometry(2,2,2),lit,700)
 const shadow=batch(new T.CircleGeometry(1,20),new T.MeshBasicMaterial({transparent:true,opacity:.52,depthWrite:false}),200)
 const rotor=batch(new T.CircleGeometry(1,22),new T.MeshBasicMaterial({transparent:true,opacity:.29,depthWrite:false}),140)
 let basis=new T.Matrix4()
 const scratch=new T.Matrix4()
 function put(batch,x,y,z,a,b,c,col,rot=0,tilt=0){
  obj.position.set(x,y,z);obj.scale.set(a,b,c)
  if(typeof rot==='number')obj.rotation.set(tilt,0,rot)
  else obj.quaternion.copy(rot)
  obj.updateMatrix()
  const i=batch.count++
  batch.setMatrixAt(i,scratch.multiplyMatrices(basis,obj.matrix))
  color.setHex(col).convertLinearToSRGB()
  batch.setColorAt(i,color)
 }
 const q=new T.Quaternion(),dir=V()
 function bone(p,r,width,col){
  dir.subVectors(r,p)
  const d=dir.length();q.setFromUnitVectors(up,dir.normalize())
  put(tube,(p.x+r.x)/2,(p.y+r.y)/2,(p.z+r.z)/2,width,width,d/2,col,q)
 }
 const loc=(x,y,z,yaw,s=1)=>basis.makeRotationZ(yaw).scale(V(s,s,s)).setPosition(x,y,z)
 function person(x,y,angle,i,step,moving,festival=false,talking=false){
  const h=.9+.16*abs(sin(i*77)),bounce=.033*abs(sin(step))*moving
  loc(x,y,0,angle,h)
  const shirt=coats[i%8],pants=i%3?0x202834:0x48545d,face=skin[i%4],z=.91+bounce
  put(shadow,0,0,.036,.38,.29,.02,0x020308)
  put(ball,0,0,z+.25,.222,.142,.34,shirt)
  put(tube,0,0,z+.16,.198,.144,.208,shirt)
  put(ball,0,0,z+.38,.267,.14,.12,shirt)
  put(tube,0,0,z+.53,.078,.079,.084,face)
  put(ball,0,.014,z+.683,.118,.126,.16,face)
  put(ball,0,-.009,z+.763,.131,.137,.106,0x15131a)
  put(ball,0,-.08,z+.69,.124,.078,.115,0x15131a)
  if(i%4===2)put(ball,0,-.135,z+.56,.115,.086,.223,0x16121b)
  if(i%5===1)put(ball,0,.092,z+.765,.139,.14,.024,shirt)
  if(i%3===0){
   put(ball,0,-.145,z+.2,.185,.091,.23,dark)
   put(cube,0,-.228,z+.18,.066,.01,.019,amber)
  }
  for(const s of [-1,1]){
   put(ball,s*.049,.124,z+.698,.016,.012,.014,dark)
   put(ball,s*.115,.014,z+.673,.022,.027,.04,face)
   if(i%3===0)bone(V(s*.123,.105,z+.38),V(s*.125,.145,z+.12),.021,dark)
   const swing=cos(step)*s*moving,lift=Math.max(0,s*sin(step))*moving
   const knee=V(.109*s,.155*swing+.062*lift,z-.413+.056*lift)
   const foot=V(.12*s,.30*swing,.102+.127*lift)
   bone(V(.108*s,0,z),knee,.099,pants);put(ball,...knee.toArray(),.096,.094,.097,pants);bone(knee,foot,.081,pants)
   put(ball,foot.x,foot.y+.049,foot.z-.028,.093,.155,.065,i%2?porcelain:dark)
   put(cube,foot.x,foot.y+.04,foot.z-.065,.083,.136,.028,0xa7a9a9)
   const elbow=V(.269*s,-.11*swing,z+.115),hand=V(.262*s,.073-.24*swing,z-.123+.04*abs(swing))
   if(talking&&s===1)hand.set(.33,.26,z+.21+.12*sin(step*2.7))
   if(festival&&i%3===1)hand.set(.39*s,.09,z+.84+.13*sin(step+s)),elbow.z=z+.59
   bone(V(.193*s,0,z+.393),elbow,.082,shirt)
   bone(elbow,hand,.055,i%3?shirt:face)
   put(ball,...hand.toArray(),.055,.06,.078,face)
  }
 }
 function rover(x,y,yaw,t,i){
  loc(x,y,0,yaw)
  const led=i%2?amber:ice
  put(shadow,0,0,.034,.69,.77,.02,0x02030a)
  put(cube,0,0,.35,.41,.49,.18,dark)
  put(cube,0,0,.58,.37,.435,.12,porcelain)
  for(const s of [-1,1]){
   for(let j=-1;j<=1;j++){
    put(tube,s*.435,j*.37,.19,.171,.171,.083,dark,q.setFromAxisAngle(V(0,1,0),PI/2))
    put(tube,s*.52,j*.37,.19,.098,.098,.014,steel,q)
    put(light,s*.537,j*.37,.19,.012,.044,.018,led,0,-t*5)
   }
   put(light,s*.381,0,.57,.012,.29,.024,led)
  }
  put(tube,0,0,.8,.15,.15,.16,steel)
  const h=1.106+.055*sin(t*2.31)
  put(ball,0,0,h,.404,.347,.32,porcelain)
  put(ball,0,.207,h,.367,.19,.227,dark)
  for(const s of [-1,1])put(light,s*.122,.388,h,.038,.016,.077,led)
  put(tube,-.27,-.24,1.237,.012,.012,.22,dark)
  put(light,-.27,-.24,1.46,.034,.034,.034,sin(t*3)>.8?0xff4822:led)
 }
 const pilots=Array.from({length:14},(_,i)=>({phase:i*2.43,speed:.33+Math.random()*.15,lamp:glow(0,0,0,2.7,i%2?0x73efff:0xffad64)}))
 function drone(x,y,z,i,t){
  const p=pilots[i],a=t*p.speed+p.phase
  const led=i%2?ice:amber
  loc(x,y,z,.37*sin(a)+PI,1.05)
  put(cube,0,0,0,.39,.278,.113,steel);put(ball,0,0,.081,.43,.29,.128,porcelain)
  put(ball,0,.12,-.164,.155,.153,.15,dark)
  put(light,0,.28,-.174,.057,.023,.04,led)
  for(const s of [-1,1])for(const k of [-1,1]){
   const u=.65*s,v=.52*k
   bone(V(.17*s,.12*k,0),V(u,v,.074),.056,dark)
   put(tube,u,v,.12,.089,.089,.12,dark)
   put(rotor,u,v,.248,.414,.414,.01,0xbed2e5)
   put(cube,u,v,.246,.387,.025,.012,dark,t*29*k*s)
   put(light,u,v,.014,.061,.061,.031,s<0?0xff3212:led)
  }
  p.lamp.visible=true;p.lamp.position.set(x,y-.32,z-.18);p.lamp.material.opacity=sin(t*3.25+i)>.77?.8:.25
 }
 // Each pedestrian chooses a fresh waypoint in a walkable bay. The intervals
 // exclude ad foundations, planters, steps, the rail and the Nexus directory.
 const zones=[]
 function bay(k,x0,x1,y0,y1,n){
  const rnd=(a,b)=>a+Math.random()*(b-a)
  for(let i=0;i<n;i++){
   const to=()=>[rnd(x0,x1),rnd(y0,y1)]
   const [x,y]=to()
   zones.push({k,x,y,to,yaw:rnd(0,6.28),pause:rnd(0,4),pace:rnd(.85,1.47),step:rnd(0,6),activity:i%4})
  }
 }
 bay(0,-7.4,-2,6,42,6);bay(0,2,7.4,6,42,6)
 bay(0,-16,-11.5,65,80,4);bay(0,-8,8,82,90,6)
 bay(0,-9.5,-5.8,50,57,3);bay(0,12,20,61,73,4)
 for(const k of [3,4,5]){
  bay(k,-6,-.95,-16,-3,5);bay(k,.95,6,-16,-3,5)
  bay(k,9,13,-24,-16,3)
 }
 bay(2,-13,13,-8,5,34)
 let before=0
 function wandering(t,x,y){
  const dt=t?Math.min(.1,Math.max(0,t-before)):0;before=t
  zones.forEach((w,i)=>{
   const [u,v]=w.k?world(w.k,w.x,w.y,0):[w.x,w.y]
   if((u-x)**2+(v-y)**2>54**2)return
   if(w.k===2){person(u,v,districts[2][2]+.13*sin(i+t),i,t*3.7+i,.18,true);return}
   if(!w.goal||w.pause>0){
    w.pause-=dt
    if(w.pause<=0)w.goal=w.to()
   }
   let speed=0
   if(w.goal&&w.pause<=0){
    const dx=w.goal[0]-w.x,dy=w.goal[1]-w.y,d=Math.hypot(dx,dy)
    const yaw=Math.atan2(-dx,dy),turn=Math.atan2(sin(yaw-w.yaw),cos(yaw-w.yaw))
    w.yaw+=turn*Math.min(1,dt*6)
    speed=Math.max(0,cos(turn))*Math.min(1,d*3)
    for(const p of zones){
     if(p===w||p.k!==w.k)continue
     const a=p.x-w.x,b=p.y-w.y
     if(a*a+b*b<.52&&a*dx+b*dy>0){
      w.goal=w.to();speed=0;w.pause=.3+Math.random();break
     }
    }
    const dist=w.pace*speed*dt
    w.x+=dx*dist/Math.max(.01,d);w.y+=dy*dist/Math.max(.01,d);w.step+=dist*4.8
    if(d<.13){w.goal=null;w.pause=1+Math.random()*5;w.activity=Math.floor(Math.random()*4)}
   }
   const resting=speed<.05
   person(u,v,w.yaw+(w.k?districts[w.k][2]:0),i,resting?t*1.8+i:w.step,speed,false,resting&&w.activity===1)
   if(resting&&w.activity===2){
    bone(V(.24,0,1.02),V(.13,.32,1.26),.06,coats[i%8])
    put(cube,.13,.32,1.3,.047,.012,.087,dark,0,.28)
    put(light,.13,.305,1.302,.038,.006,.071,ice,0,.28)
   }
  })
 }
 function cyberDog(x,y,yaw,t,speed,scale=1){
  loc(x,y,.016,yaw,scale)
  const stride=t*7.1,scan=(1-speed)*(.5+.5*sin(t*2.45))
  const height=.51+abs(sin(stride))*.04*speed
  put(shadow,0,0,.013,.316,.64,.018,0x050812)
  put(cube,0,0,height,.184,.38,.128,dark)
  put(cube,0,-.02,height+.126,.169,.332,.042,porcelain)
  for(const s of [-1,1]){
   put(light,s*.19,.036,height+.072,.008,.236,.012,ice)
   for(const j of [-1,1]){
    const angle=stride+(s*j<0?PI:0)
    const hip=V(s*.19,j*.274,height),knee=V(s*.224,j*.259-.123*j+.068*sin(angle)*speed,height-.207)
    const paw=V(s*.212,j*.31+.142*sin(angle)*speed,.05+.1*speed*Math.max(0,cos(angle)))
    put(ball,...hip.toArray(),.086,.088,.086,steel)
    bone(hip,knee,.058,porcelain);put(ball,...knee.toArray(),.056,.06,.06,amber)
    bone(knee,paw,.036,dark);put(ball,...paw.toArray(),.056,.079,.044,dark)
   }
  }
  const neck=V(.085*sin(t*2)*(1-speed),.478,height+.19-.32*scan)
  bone(V(0,.27,height),neck,.091,steel)
  put(cube,...neck.toArray(),.152,.119,.104,porcelain)
  put(cube,neck.x,.593,neck.z,.145,.038,.08,dark)
  for(const s of [-1,1]){
   put(light,neck.x+s*.063,.635,neck.z,.024,.006,.031,ice)
   bone(V(neck.x+s*.092,.45,neck.z+.076),V(neck.x+s*.13,.416,neck.z+.188),.024,dark)
  }
  const tail=V(.134*sin(t*7),-.62,height+.193+.04*sin(t*4))
  bone(V(0,-.349,height),tail,.022,porcelain);put(ball,...tail.toArray(),.036,.036,.036,amber)
 }
 function dogs(t){
  const f=t*.175+1.02, speed=Math.min(1,abs(cos(f))*2.7)
  cyberDog(7.3*sin(f),-4.15+.56*cos(2*f),-PI*.5*Math.tanh(8*cos(f)),t,speed,1.16)
  const g=t*.25-.63
  cyberDog(-4.76+3.6*sin(g),54.71+.47*cos(g),-PI*.5*Math.tanh(9*cos(g)),t+.42,Math.min(1,abs(cos(g))*2.45),1.23)
 }

 // Short exchanges at the edges of the plaza. Both speakers are stationary
 // and share one world-space sprite so two lines never compete for attention.
 const words=[
  ['First Gyanith?', 'Yeah. You racing?'],
  ['Solar Rush rematch?', 'After the show.'],
  ['Meet at the Nexus?', 'See you there!'],
  ['Did the bot work?', 'On the last try!']
 ]
 const bubble=document.createElement('canvas');bubble.width=512;bubble.height=156
 const pen=bubble.getContext('2d'),note=new T.CanvasTexture(bubble)
 const dialogue=new T.Sprite(new T.SpriteMaterial({map:note,depthWrite:false,transparent:true}))
 scene.add(dialogue)
 let lastStop=-1,arrived=0,phrase=''
 function chatter(t,id,camera){
  if(camera.aspect<.84||!document.querySelector('#intro').hidden){lastStop=-1;dialogue.visible=false;return}
  if(id!==lastStop){lastStop=id;arrived=t}
  dialogue.visible=false
  if(![0,1,3,4,5,2].includes(id))return
  const pos=id===1?[-2.68,58.25]:id===0?[-9.58,-3.28]:world(id,-10.75,-18.5,0)
  const a=id>1?districts[id][2]:0
  const f=t-arrived,phase=f%24,who=phase<7?0:1
  const line=words[(id+Math.floor(f/24))%words.length][who]
  const age=phase-(who===0?3.2:7.4)
  const s=who===0?-1:1
  for(const k of [-1,1])person(pos[0]+k*.61*cos(a),pos[1]+k*.61*sin(a),a+k*1.57,30+(k+1)/2,t*1.7,.06,false,s===k&&age>0&&age<3.3)
  if(!t||age<0||age>3.28)return
  dialogue.position.set(pos[0]+s*.61*cos(a),pos[1]+s*.61*sin(a),2.28+.025*sin(t*2))
  const p=dialogue.position.clone().project(camera)
  if(Math.abs(p.x)>.90||Math.abs(p.y)>.7||p.z>1)return
  if(line!==phrase){
   phrase=line;pen.clearRect(0,0,512,156);pen.beginPath()
   pen.roundRect(6,5,500,110,40);pen.moveTo(216,109);pen.lineTo(239,150);pen.lineTo(265,109)
   pen.fillStyle='#0b1824ed';pen.fill();pen.strokeStyle='#fbdfaaad';pen.lineWidth=3;pen.stroke()
   pen.textAlign='center';pen.fillStyle='#fff5d9';pen.font='600 46px Arial';pen.fillText(line,256,77,444)
   note.needsUpdate=true
  }
  const w=2*Math.tan(camera.fov*PI/360)*camera.position.distanceTo(dialogue.position)*Math.min(.173,121/innerHeight)
  dialogue.scale.set(w,w*.305,1);dialogue.visible=true;dialogue.material.opacity=.91*Math.min(1,age*3,(3.28-age)*3)
 }


 return (t,camera,id)=>{
  const {x,y}=camera.position
  for(const b of pool)b.count=0
  for(const p of pilots)p.lamp.visible=false
  chatter(t,id,camera)
  wandering(t,x,y)
  if(Math.abs(x)<40)dogs(t)
  for(const k of [0,1,3,4,5,2]){
   const a=k>1?districts[k][2]:0
   const origin=k===0?[0,1]:k===1?[0,70]:world(k,0,0,0)
   if(Math.hypot(x-origin[0],y-origin[1])>72)continue
   const pos=(u,v)=>[origin[0]+u*cos(a)-v*sin(a),origin[1]+v*cos(a)+u*sin(a)]
   const i=[0,1,3,4,5,2].indexOf(k)*2
   for(let j=0;j<2;j++){
    const p=pilots[i+j],f=p.speed*t+p.phase
    const u=(j?1:-1)*(k===0?6.2:10)+3*sin(f)+.82*sin(1.84*f)
    const v=(k===0?j?8:1:k===1?-4:-13)+3*cos(.68*f)
    const z=(k===0?5.54:k===1?8.5:9.7)+1.2*sin(.87*f)+.27*cos(2.5*f)
    drone(...pos(u,v),z,i+j,t)
   }
   const f=t*.18+i
   if(k===1)rover(10.19*sin(f),70+10.19*cos(f),-f-PI/2,t,i)
   else if(k===0)rover(8.66+.27*cos(f),7.6+5.1*sin(f),PI*.5*(1-Math.tanh(7*cos(f))),t,i+1)
   else rover(...pos(7.8*sin(f),-20+2*cos(f)),a-Math.atan2(7.8*cos(f),-2*sin(f)),t,i+1)
  }
  for(const k of [3,4]){
   const [u,v]=world(k,0,10,0)
   if(Math.hypot(x-u,y-v)>55)continue
   for(const s of [-1,1]){
    loc(...world(k,s*4.61,10.4,0),districts[k][2])
    if(k===4){
     for(let j=0;j<13;j++){
      const z=.94+j*.19+.23*sin(t*1.3),a=t*.73+j*.21
      put(cube,0,0,z,.53,.53,.056,steel,a)
      put(light,0,0,z+.057,.52,.52,.01,j%3?0x2c9dac:ice,a)
     }
    }else{
     const f=t*.92+s
     const joint=[V(0,0,.36),V(0,0,1.18),V(s*(.61+.21*sin(f)),0,2.78+.22*cos(f)),V(s*(-.68+.36*sin(f)),0,3.4+.25*cos(f)),V(s*(-.72+.37*sin(f)),0,2.83+.27*cos(f))]
     for(let i=0;i<4;i++){
      const p=joint[i]
      bone(p,joint[i+1],i===0?.37:.17,i===0?steel:0xe47825)
      put(tube,p.x,0,p.z,.265,.265,.245,dark,q.setFromAxisAngle(V(1,0,0),PI/2))
      put(tube,p.x,-.258,p.z,.17,.17,.025,steel,q)
      put(light,p.x,-.29,p.z,.058,.05,.058,amber)
     }
     const tip=joint[4]
     for(const side of [-1,1])put(cube,tip.x+side*(.12+.044*sin(f)),0,tip.z-.16,.042,.086,.22,porcelain)
    }
   }
  }

  for(const b of pool){b.instanceMatrix.needsUpdate=true;if(b.instanceColor)b.instanceColor.needsUpdate=true}
 }
}

