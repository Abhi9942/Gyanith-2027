import T from './three-170.js?v=summit16'
import {world,districts} from './blocks.js?v=summit16'
const V=(...a)=>new T.Vector3(...a)
const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry()
const mat=new Map()
function box(g,x,y,z,w,d,h,col){
 if(!mat.has(col))mat.set(col,new T.MeshBasicMaterial({color:new T.Color(col).convertLinearToSRGB()}))
 const m=new T.Mesh(cube,mat.get(col));m.position.set(x,y,z);m.scale.set(w,d,h);g.add(m);return m
}
function panel(scene,p,angle,w,h,W,H,neon,raised=true){
 const frame=new T.Group();scene.add(frame);frame.position.set(...p);frame.rotation.z=angle
 const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H
 const ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas);map.anisotropy=4
 const surface=new T.Mesh(plane,new T.MeshBasicMaterial({map}))
 surface.scale.set(w,h,1);surface.rotation.x=Math.PI/2;surface.position.y=-.25
 frame.add(surface)
 box(frame,0,.08,0,w+.38,.56,h+.38,0x172434)
 box(frame,0,-.201,0,w+.18,.06,h+.18,0x070e14)
 for(const s of [-1,1]){
  box(frame,0,-.21,s*(h*.5+.135),w+.34,.062,.034,neon)
  box(frame,s*(w*.5+.21),.08,0,.09,.68,h+.35,0x786247)
  box(frame,s*(w*.5+.265),-.18,0,.035,.07,h*.57,neon)
  if(raised){
   box(frame,s*w*.4,.14,-p[2]/2,.24,.43,p[2],0x2b3743)
   box(frame,s*w*.4,-.096,-p[2]/2,.048,.025,p[2],neon)
   box(frame,s*w*.4,0,-p[2]+.16,.65,.99,.32,0x303c48)
  }
 }
 if(raised){
  box(frame,0,0,-p[2]+.075,w+.8,1.28,.15,0x161d24)
  box(frame,0,-.65,-p[2]+.068,w+.72,.03,.026,neon)
  for(let i=-6;i<=6;i++)box(frame,i*w*.045,-.025,-h*.5-.27,.12,.26,.14,0x192635)
 }
 return {map,tex:map,ctx,frame,W,H,w:1,h:1,m:surface}
}
function type(c,text,x,y,size,color,max=1000,font='Arial',weight=700){
 c.fillStyle=color;c.font=weight+' '+size+'px '+font;c.fillText(text,x,y,max)
}
export function signage(scene,camera,renderer,posters){
 const ads=[],logos=new Map()
 const board=document.querySelector('#districts'),exhibits=document.querySelector('#exhibits')
 function ad(p,a,w,h,color){
  ads.push(panel(scene,p,a,w,h,1024,430,color,true))
 }
 for(const s of [-1,1]){
  ad([s*13.3,8,8.25],-s*.61,8.6,3.64,0xff844d)
  ad([s*13.35,34,7.6],-s*.64,8.35,3.52,0xffcb70)

 }
 for(const k of [3,4,5,2]){
  const a=districts[k][2]
  for(const s of [-1,1])ad(world(k,s*(k===2?26:18),k===2?-15:-12.3,5.5),a-s*.28,7.6,3.18,districts[k][4])
 }
 // In the absence of published partners, these are festival-owned posters.
 const house=['GYANITH','AFTER HOURS','THE GRID','THE PULSE'].map((title,i)=>({title,tier:['NIT PUDUCHERRY','KARAIKAL   •   2027','COMPETITIONS','LIVE MUSIC'][i]}))
 let last='',dirty=true
 function refreshAds(t){
  const sponsor=window.cityPartners?.()||[]
  const list=sponsor.length?sponsor:house
  const clock=Math.floor(t/8),key=clock+JSON.stringify(list)
  if(last===key)return
  last=key
  ads.forEach(({ctx:c,map,W,H},i)=>{
   if(i===0||i===2){entranceGraphic(c,i);map.needsUpdate=true;return}
   const e=list[(clock+i)%list.length]
   const col=['#ff6537','#70d8ff','#ffd787','#ae99ff'][(clock+i)%4]
   const bg=c.createLinearGradient(0,0,W,H)
   bg.addColorStop(0,'#0a121f');bg.addColorStop(1,col+'77')
   c.fillStyle='#101e2b';c.fillRect(0,0,W,H);c.fillStyle=bg;c.fillRect(0,0,W,H)
   c.strokeStyle=col;c.lineWidth=10
   for(let j=0;j<12;j++){c.beginPath();c.ellipse(970,160,124+j*18,240+j*18,.52,0,Math.PI*2);c.stroke()}
   type(c,e.tier||'FESTIVAL PARTNER',48,78,39,col,650,'monospace')
   const url=e.asset?'/images/'+encodeURIComponent(e.id)+'?v='+encodeURIComponent(e.asset):null
   if(url&&!logos.has(url)){
    const img=new Image();logos.set(url,img);img.onload=()=>{last='';dirty=true};img.src=url
   }
   const img=logos.get(url)
   if(img?.naturalWidth){
    const f=Math.min(632/img.width,205/img.height)
    c.drawImage(img,48,100,img.width*f,img.height*f)
   }else type(c,e.title.toUpperCase(),42,271,120,'#fff9eb',675)
   type(c,'G  /  27      +      '+String(i+1).padStart(2,'0'),48,379,33,col,520,'monospace')
   c.fillStyle='#01091624';for(let y=0;y<H;y+=5)c.fillRect(0,y,W,1)
   map.needsUpdate=true
  })
 }
 const gateways=[0,2].map((n,i)=>{
  const a=document.createElement('a'),o=ads[n]
  a.className='plazaLink';a.href=i?'/events':'/tickets';a.setAttribute('aria-label',i?'Register for events':'Festival passes')
  document.querySelector('#voyage').append(a)
  return {a,o}
 })
 function gateway(id){
  // Pull the signs in from the trees on narrow screens.
  const inset=1-T.MathUtils.smoothstep(camera.aspect,.69,1.42)
  for(const [i,{a,o}] of gateways.entries()){
   const side=i?1:-1
   o.frame.position.x=side*(13.3-5*inset)
   o.frame.rotation.z=-side*(.61-.32*inset)
   a.hidden=id!==0
   if(!a.hidden)face(a,o)
  }
 }
 function entranceGraphic(c,i){
  c.drawImage(posters[i===0?0:1].image,0,0,1024,430)
 }
 const rect=renderer.domElement
// Physical sign graphics. All interactive zones are derived from the camera,
 // so keyboard and pointer activation share the same programme buttons.
 const emit=[],balls=[]
 const make=(parent,geo,material,x,y,z)=>{
  const m=new T.Mesh(geo,material);m.position.set(x,y,z);parent.add(m);return m
 }
 const flat=hex=>new T.MeshBasicMaterial({color:new T.Color(hex).convertLinearToSRGB()})
 const mount=(id,u,v,h)=>{
  const g=new T.Group();scene.add(g)
  if(id){g.position.set(...world(id,u,v,h));g.rotation.z=districts[id][2]}
  else g.position.set(u,v,h)
  return g
 }
 function print(g,x,y,z,w,h,W,H,alpha=false){
  const c=document.createElement('canvas');c.width=W;c.height=H
  const tex=new T.CanvasTexture(c);tex.anisotropy=4
  const m=make(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:alpha,depthWrite:!alpha,side:T.DoubleSide,alphaTest:alpha?.035:0}),x,y,z)
  m.rotation.x=Math.PI/2
  return {g,m,ctx:c.getContext('2d'),tex,w,h,W,H,stamp:null}
 }
 function update(o,key,fn){
  if(o.stamp===key)return
  o.stamp=key;o.ctx.clearRect(0,0,o.W,o.H);fn(o.ctx);o.tex.needsUpdate=true
 }
 function texture(c,w,h,density=18000){
  for(let j=0;j<density;j++){
   c.fillStyle=j%2?'#00000014':'#ffffff10';c.fillRect(Math.random()*w,Math.random()*h,Math.random()*3,1.3)
  }
 }
 function lines(c,txt,x,y,max,size,dy,limit,col,font='Arial'){
  c.font='600 '+size+'px '+font;c.fillStyle=col
  let line='',n=1
  for(const token of String(txt).split(/\s+/)){
   if(c.measureText(line+' '+token).width>max&&line){
    if(n===limit){c.fillText(line+'…',x,y,max);return}
    c.fillText(line,x,y,max);line='';y+=dy;n++
   }
   line+=(line?' ':'')+token
  }
  c.fillText(line,x,y,max)
 }
 function face(b,o,top=0,bottom=1,left=0,right=1){
  if(!b)return
  o.m.updateWorldMatrix(true,false)
  const pts=[[left,top],[right,top],[right,bottom],[left,bottom]].map(([u,v])=>{
   const pt=V((u-.5)*o.w,(.5-v)*o.h,0).applyMatrix4(o.m.matrixWorld).project(camera)
   return [(pt.x+1)*rect.clientWidth/2,(1-pt.y)*rect.clientHeight/2]
  })
  const xx=pts.map(p=>p[0]),yy=pts.map(p=>p[1]),x=Math.min(...xx),y=Math.min(...yy)
  b.style.cssText='left:'+x+'px;top:'+y+'px;width:'+(Math.max(...xx)-x)+'px;height:'+(Math.max(...yy)-y)+'px;clip-path:polygon('+pts.map(p=>(p[0]-x)+'px '+(p[1]-y)+'px').join(',')+')'
 }
 const lab=mount(4,0,11.45,2.79)
 box(lab,0,.065,0,7.2,.26,4.44,0x626664)
 box(lab,0,-.08,0,7.1,.091,4.35,0xb8b9b0)
 box(lab,0,-.25,-2.22,7.22,.47,.07,0x6b7178)
 for(const s of [-1,1]){
  box(lab,s*3,.13,-1,.131,.21,3.57,0x576476)
  box(lab,s*3,0,-2.72,.33,1.37,.11,0x2e3944)
 }
 for(let j=0;j<4;j++)box(lab,-2.76+.47*j,-.31,-2.143,.395,.084,.074,[0x154889,0xc6471a,0x113637,0x334939][j])
 const white=print(lab,0,-.134,0,6.97,4.24,1460,896)
 const shaft=new T.ConeGeometry(1,1,36,1,true)
 shaft.translate(0,-.5,0)
 const beam=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
 vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec2 p;void main(){gl_FragColor=vec4(.52,.79,1.,.021+.1*p.y*p.y);}'})
 const projector=make(lab,shaft,beam,0,-5.8,2.86)
 projector.rotation.x=2.69;projector.scale.set(3.52,6.28,2.21)
 function paintLab(c,e,selected){
  const paper=c.createRadialGradient(640,415,45,740,420,850)
  paper.addColorStop(0,'#eeeee0');paper.addColorStop(1,'#909d9c')
  c.fillStyle=paper;c.fillRect(0,0,1460,896);texture(c,1460,896,29000)
  c.fillStyle='#203a8718'
  for(let x=33;x<1460;x+=42)for(let y=29;y<896;y+=42)c.fillRect(x,y,3,3)
  const ink='#113961',hand='"Segoe Print", cursive'
  type(c,'THE FORGE     /     WORKSHOP '+(e?.serial||'—'),75,100,43,ink,980,'monospace')
  type(c,e?.page||'',1197,100,40,'#8b3019',195,'monospace')
  c.fillStyle=ink;c.fillRect(74,142,1310,5)
  lines(c,e?.title||'Workshop schedule',72,287,840,94,99,2,ink,hand)
  lines(c,e?.details||'Programme to be announced.',83,484,787,41,55,4,'#263b4c')
  type(c,e?.when||'',84,729,35,ink,930)
  type(c,selected?'Open workshop →':'View details ↗',80,832,49,'#922d16',569,hand)
  type(c,'↑    SCROLL    ↓',989,819,38,ink,389,'monospace')
  c.strokeStyle='#235080';c.lineWidth=6;c.lineJoin='round'
  const line=(...xy)=>{c.beginPath();for(let i=0;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);c.stroke()}
  if(/synth|sound|audio/i.test(e?.title)){
   c.strokeRect(963,331,400,233)
   for(let j=0;j<10;j++){c.strokeRect(973+j*38,421,38,127);if(j%4!==1&&j<9){c.fillStyle=ink;c.fillRect(1001+j*38,422,22,70)}}
   for(let i=0;i<6;i++){c.beginPath();c.arc(1006+i*60,373,14,0,6.29);c.stroke()}
   type(c,'oscillator',1030,274,40,ink,350,hand);line(1188,286,1144,337)
  }else{
   c.strokeRect(1055,308,221,243);c.strokeRect(1090,343,151,173)
   for(let i=0;i<6;i++){line(1012,333+i*37,1052,333+i*37);line(1277,333+i*37,1323,333+i*37)}
   line(1055,367,985,367,985,267,1166,267,1166,308)
   line(1323,514,1351,514,1351,606,1100,606,1100,551)
  }
  c.strokeStyle='#953019';line(83,846,451,842,507,849)
 }
 // Holograms combine depth-tested wire geometry, scanning planes and emitters.
 const colors=[0xff7853,0x6cecff,0xf6c873]
 for(let j=0;j<3;j++){
  const s=j-1,base=mount(3,s*3.42,10.3-Math.abs(s)*.4,0)
  const model=new T.Group();base.add(model);model.position.z=2.29
  const wire=new T.LineBasicMaterial({color:new T.Color(colors[j]).convertLinearToSRGB(),transparent:true,opacity:.87,blending:T.AdditiveBlending})
  const skin=new T.MeshBasicMaterial({color:colors[j],transparent:true,opacity:.19,depthWrite:false,blending:T.AdditiveBlending})
  function form(geo,x=0,y=0,z=0,rx=0,ry=0){
   const m=make(model,geo,skin,x,y,z);m.rotation.set(rx,ry,0)
   m.add(new T.LineSegments(new T.EdgesGeometry(geo,13),wire))
  }
  if(j===0){
   form(new T.BoxGeometry(1.49,1.37,.46),0,0,-.13)
   for(const side of [-1,1]){
    form(new T.CylinderGeometry(.384,.384,.29,16),side*.81,-.17,-.23,0,Math.PI/2)
    form(new T.TorusGeometry(.25,.022,5,18),side*.975,-.17,-.23,0,Math.PI/2)
    form(new T.CylinderGeometry(.135,.135,.23,12),side*.25,-.37,.27,Math.PI/2)
   }
   form(new T.BoxGeometry(.99,.61,.21),0,0,.23)
   for(let i=-2;i<=2;i++)form(new T.BoxGeometry(.115,.33,.15),i*.21,-.81,-.34)
  }else if(j===1){
   form(new T.IcosahedronGeometry(.94,0))
   form(new T.OctahedronGeometry(.57,0))
   for(let i=-1;i<=1;i++)form(new T.TorusGeometry(1.13,.018,5,42),0,0,0,.6*i,.75*i)
  }else{
   form(new T.BoxGeometry(1.35,.31,1.35))
   form(new T.BoxGeometry(.89,.43,.89))
   for(const side of [-1,1])for(let i=-3;i<=3;i++){
    form(new T.BoxGeometry(.28,.07,.081),side*.81,0,i*.17)
    form(new T.BoxGeometry(.081,.07,.28),i*.17,0,side*.81)
   }
  }
  const rays=new T.ShaderMaterial({uniforms:{clock:{value:0},col:{value:new T.Color(colors[j])}},transparent:true,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false,
  vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 col;uniform float clock;varying vec2 p;void main(){float v=pow(.5+.5*cos(p.x*226.2+clock),6.);gl_FragColor=vec4(col,(.16+.18*v)*pow(1.-p.y,2.));}'})
  make(base,new T.CylinderGeometry(1.36,.41,2.95,48,1,true),rays,0,2,0).rotation.x=Math.PI/2
  const rim=make(base,new T.TorusGeometry(.96,.016,6,52),flat(colors[j]),0,0,.59)
  const label=print(base,0,-.19,4.05,3.11,.86,900,240,true)
  emit.push({base,model,rays,rim,label})
 }
 const pit=mount(5,0,9.75,1.22)
 const felt=print(pit,0,0,0,6.01,3.42,1200,684);felt.m.rotation.x=0
 update(felt,'felt',c=>{
  const g=c.createRadialGradient(570,300,23,600,342,703);g.addColorStop(0,'#13716a');g.addColorStop(1,'#032c36')
  c.fillStyle=g;c.fillRect(0,0,1200,684);texture(c,1200,684,42000)
  c.strokeStyle='#e6d7b437';c.lineWidth=4;c.beginPath();c.arc(600,342,295,0,6.29);c.stroke()
  type(c,'THE  PIT     /     27',438,98,29,'#d7ede589',410,'monospace')
 })
 for(let j=0;j<3;j++){
  const x=(j-1)*1.83
  const m=make(pit,new T.SphereGeometry(.37,36,24),new T.MeshPhongMaterial({color:[0xcf321e,0x222a40,0xd99312][j],shininess:49,specular:0xffffff}),x,0,.39)
  const decal=print(pit,x,-.248,.66,.46,.46,160,160,true);decal.m.rotation.x=.75
  const label=print(pit,x,-.91,.028,1.78,.54,768,220,true);label.m.rotation.x=.16
  const shade=make(pit,new T.CircleGeometry(.43,32),new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.58}),x,.04,.014)
  balls.push({m,decal,label,shade})
 }
 const cue=make(pit,new T.CylinderGeometry(.018,.05,4.48,10),flat(0xe3b476),-.39,1.22,.103);cue.rotation.z=1.48
 make(pit,new T.SphereGeometry(.19,20,16),flat(0xfff9db),2.31,.93,.195)
 const led=panel(scene,[0,101.45,14.6],0,26.2,13.1,1680,840,0xffca81,false)
 const stage=panel(scene,world(2,0,17.4,8),districts[2][2],31,11,1500,533,0xff3867,false)
 function media(o,e,live){
  const key=JSON.stringify(e)||'empty'
  update(o,key,c=>{
   const W=o.W,H=o.H
   const bg=c.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#050d21');bg.addColorStop(.55,live?'#321733':'#192e42');bg.addColorStop(1,live?'#ab174d':'#70412c')
   c.fillStyle=bg;c.fillRect(0,0,W,H)
   c.lineWidth=7;c.strokeStyle=live?'#ff5686':'#efaa5c'
   for(let j=0;j<17;j++){
    c.beginPath();c.ellipse(W*.91,H*.53,120+j*18,215+j*17,-.72,0,Math.PI*2);c.stroke()
   }
   type(c,live?'GYANITH   /   LIVE':'GYANITH     •     FESTIVAL PROGRAMME     /     '+(e?.page||'2027'),74,99,47,'#ffc386',W*.8,'monospace')
   type(c,e?.title||'Gyanith 2027',62,live?273:284,live?145:143,'#fff4de',W*.68)
   type(c,e?.when||'NIT Puducherry    /    Karaikal',74,live?369:390,48,'#b5edff',W*.72)
   if(live&&e?.details&&!e.hidden)lines(c,e.details,74,449,1010,33,41,2,'#ffdaec')
   if(!live){
    lines(c,e?.details||'The programme will appear here when announced.',74,502,1070,46,58,4,'#fff4e5')
    type(c,e?.meta||'AFTER HOURS',74,779,39,'#ffc47a',1190,'monospace')
   }
   c.fillStyle='#01071033';for(let j=0;j<H;j+=5)c.fillRect(0,j,W,1)
   for(let j=0;j<W;j+=5)c.fillRect(j,0,1,H)
  })
 }

 const desk=mount(5,0,14.7,0)
 box(desk,0,0,.94,6.5,1.25,1.79,0x090d18)
 box(desk,0,-.68,1.79,6.8,.12,.067,0xb174fa)
 for(const s of [-1,1]){
  box(desk,s*2.08,0,2.23,.18,.25,.91,0x465264)
  box(desk,s*4.25,0,3.03,1.15,1.26,2.36,0x1a1c28)
  for(let j=0;j<3;j++){
   const ring=make(desk,new T.TorusGeometry(.318,.031,5,32),flat([0xff548c,0xa078ff,0x79cdfa][j]),s*4.25,-.65,2.3+j*.74)
   ring.rotation.x=Math.PI/2
  }
 }
 box(desk,0,-.034,3.77,6.19,.34,3.44,0x242638)
 box(desk,0,-.259,2.13,6,.06,.05,0x9b63ff)
 const monitor=print(desk,0,-.235,3.81,5.94,3.18,960,520)
 const arcade=document.createElement('a');arcade.href='/arcade';arcade.setAttribute('aria-label','Play Solar Rush on the arcade monitor')
 arcade.id='monitorHit';document.querySelector('#voyage').append(arcade)
 for(let i=0;i<17;i++)for(let j=0;j<4;j++)box(desk,i*.135-1.1,-.83-j*.112,1.89,.123,.099,.055,j===1?0x8455ff:0x42404c)
 let lastFrame=-100
 function displayGame(t){
  if(t>0&&t-lastFrame<.07&&t>=lastFrame)return
  const image=window.solarAttract?.(t)
  if(!image)return
  const c=monitor.ctx
  c.drawImage(image,0,0,960,520)
  c.fillStyle='#031630aa';c.fillRect(0,0,960,112)
  type(c,'SOLAR RUSH',34,84,78,'#fff3df',571)
  type(c,'▶  PLAY',705,77,51,'#86ffff',221)
  monitor.tex.needsUpdate=true;lastFrame=t
 }
 const hovered=b=>b?.matches(':hover,:focus-visible')
 const names=['Events','Workshops','Gaming','Pro Shows']
 return (t,id)=>{
  refreshAds(t);gateway(id)
  const narrow=innerWidth/innerHeight<1
  const data=window.venueView||{},page=data.entries||[]
  const b=[...exhibits.children]
  const focused=b.findIndex(hovered)
  const visible=n=>id===n||id===-1&&camera.position.distanceTo(n===8?desk.position:n===6?lab.position:emit[1].base.position)<45
  if(visible(6)){
   const e=page[0]
   update(white,JSON.stringify(e)+focused,c=>paintLab(c,e,focused===0))
   if(id===6)face(b[0],white)
  }
  const active=id===7||id===8
  const shift=page.length===1?1:0
  for(let j=0;j<3;j++){
   const i=j-shift,e=page[i],entry=b[i]
   const {base,model,label,rim,rays}=emit[j]
   const isHover=i>=0&&focused===i&&!!entry
   const live=!!e&&active
   model.visible=rays.visible=rim.visible=id!==7||live
   label.m.visible=id===7&&live
   model.rotation.set(.2*Math.sin(t*.78),.12*Math.cos(t*.71),.42*Math.sin(t*.84+j)+.33)
   model.position.z=2.25+.105*Math.sin(t*1.95+j)
   model.scale.setScalar(isHover?1.14:1)
   rays.uniforms.clock.value=t*1.8
   rim.position.z=.64+(t*.83+j*.3)%1.7
   rim.scale.setScalar(.43+.45*Math.sin(rim.position.z))
   if(id===7&&e){
    update(label,e.title+isHover,c=>{
     c.textAlign='center';c.shadowColor=['#ff4422','#13ddff','#ffad40'][j];c.shadowBlur=18
     type(c,e.title,450,115,97,'#ffffff',844)
     type(c,isHover?'OPEN BRIEF  ↗':(e.format||'View brief').toUpperCase()+'   ↗',450,197,50,'#e1faff',800,'monospace')
    })
    face(entry,label,0,4.52)
   }
   const ball=balls[j]
   if(visible(8)){
    for(const o of [ball.m,ball.shade,ball.decal.m,ball.label.m])o.visible=!!e&&id===8
    if(id===8&&e){
     update(ball.decal,e.serial+isHover,c=>{
      c.fillStyle=isHover?'#bdf6ff':'#fff6df';c.beginPath();c.arc(80,80,77,0,Math.PI*2);c.fill()
      c.textAlign='center';type(c,String(Number(e.serial)),80,116,104,'#10101b',131)
     })
     update(ball.label,e.title+isHover,c=>{c.textAlign='center';type(c,e.title,384,131,96,isHover?'#ffdc75':'#f7f9f2',755)})
     face(entry,ball.label,-3.6,1.12)
    }
   }
  }
  arcade.hidden=id!==8
  if(visible(8)){displayGame(t);if(id===8)face(arcade,monitor)}
  if(id===11)media(led,window.ledEntry,false)
  else if(!led.stamp||led.full){
   update(led,'sky',c=>{
    c.fillStyle='#112135';c.fillRect(0,0,1680,840)
    for(let i=0;i<160;i++){c.fillStyle=i%7?'#3d5e73':'#88a9aa';c.fillRect(i*11,60+100*Math.sin(i*.12),4,600)}
   })
  }
  led.full=id===11
  media(stage,window.gyanithActs?.[id===2?data.index:0]||{title:'THE PULSE',when:'GYANITH    /    PRO SHOWS'},true)
 }
}


