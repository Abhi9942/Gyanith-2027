import {buildArcade} from './arcade.js?v=light19'
import {makeLens,focusDistance,pavementShadow} from './optics.js?v=light19'
import {createRail} from './rail.js?v=fast28'
import {model} from './geometry.js?v=fast28'
import {world,local,districts} from './blocks.js?v=summit16'
import {signage} from './signage.js?v=light19'
import {streetLife} from './street.js?v=light19'
import T from './three-170.js?v=summit16'
const V=(...p)=>new T.Vector3(...p)
const surface=`
uniform float dawn;
uniform sampler2D stone;
uniform float time;
uniform vec2 fault;
uniform float arrival;
varying vec3 w;
varying float id;
float hash(vec2 p){return fract(sin(dot(p,vec2(45.32,78.98)))*3543.36);}
vec3 fog(vec3 col,float d){
 float f=1.-exp(-pow(d*mix(.008,.004,smoothstep(10.,55.,abs(cameraPosition.z))),1.6));
 vec3 haze=mix(vec3(.245,.365,.52),vec3(.92,.735,.58),dawn);
 return mix(col,haze+.12*exp(-max(w.z,0.)*.09),mix(f,sqrt(f),.65*dawn));
}
void main(){
 vec3 n=normalize(cross(dFdx(w),dFdy(w)));
 vec3 eye=cameraPosition-w;
 float d=length(eye);
 vec2 uv=abs(n.z)>.6?w.xy:vec2(abs(n.x)>.6?w.y:w.x,w.z);
 vec3 grain=texture2D(stone,uv*.12).rgb;
 float k=floor(id+.5);
 vec3 c=vec3(.105,.151,.202);
 if(k==1.)c*=.45;
 if(k==2.)c*=1.85;
 if(k==3.||k==4.||k==8.)c=vec3(.39,.236,.127);
 if(k==7.)c=vec3(.025,.10,.085);
 vec3 refl=reflect(-normalize(eye),n);
 c*=.48+max(.0,dot(n,normalize(vec3(.5,-.35,.8))))*.68+grain.r;
 c+=pow(max(0.,dot(refl,normalize(vec3(-.28,.30,.4)))),12.)*vec3(.17,.21,.28);
 c*=.48+.52*smoothstep(.0,2.,w.z);
 if(k==5.||k==6.){
  vec2 grid=uv*vec2(.61,.32);
  vec2 a=fract(grid);
  float seed=hash(floor(grid)+floor(w.x+w.y-uv.x)*.37);
  float row=hash(vec2(floor(grid.y),6.));
  c=vec3(.049,.092,.14)*(.46+seed*.55+row*.65+max(0.,refl.z));
  if(k==6.&&seed>.79+.16*row&&a.y>.28&&a.y<.87&&a.x>.15&&a.x<.84){
   c=mix(vec3(1.,.69,.39),vec3(.52,.75,1.),step(.68,row))*(.45+hash(floor(grid)*3.)*.6);
   c*=.65+.35*smoothstep(.46,.85,a.y);
  }
  if(a.x<.055||a.y<.09)c*=.36;
 }
 if(k>=9.){
  c=k==9.?vec3(1.,.98,.9):k==10.?vec3(1.,.66,.24):k==11.?vec3(1.,.18,.044):k==12.?vec3(.19,.87,1.):k==13.?vec3(.69,.36,1.):k==14.?vec3(1.,.12,.36):k==15.?vec3(1.,.825,.546):vec3(.67,.84,1.);
 if(k==17.)c=vec3(0.9412,0.9961,1.0000);
 if(k==18.)c=vec3(0.0157,0.2706,0.6863);
 if(k==19.)c=vec3(0.0235,0.4118,0.8745);
 if(k==20.)c=vec3(0.0235,0.4863,0.9647);
 if(k==21.)c=vec3(0.4510,0.8078,0.9843);
 if(k==22.)c=vec3(0.7529,0.9451,0.9922);
 if(k==23.)c=vec3(0.1608,0.6118,0.9804);
 if(k==24.)c=vec3(0.3255,0.7333,0.9843);
 if(k==25.)c=vec3(0.5333,0.8510,0.9882);
 if(k==26.)c=vec3(0.3725,0.7608,0.9843);
 if(k==27.)c=vec3(0.7373,0.9373,0.9922);
 if(k==28.)c=vec3(0.4745,0.8196,0.9882);
  if(abs(w.y)<.7 && k==15.)c=abs(n.y)>.9?vec3(.96,.76,.47)+.125*smoothstep(.0,1.4,w.z)+grain.r*.14:vec3(.61,.34,.15)*(.35+abs(n.z)+grain.r);
  if(k==15.&&abs(w.y)<.7){
   c+=vec3(.016,.045,.08)*(.5+.5*cos(w.x*.64-time*1.26));
   float segment=w.x< -7.67?0.:w.x< -4.13?1.:w.x< -.35?2.:w.x<3.07?3.:w.x<4.56?4.:w.x<7.88?5.:6.;
   float fade=smoothstep(segment,segment+.85,arrival);
   float chase=1.-smoothstep(.0,1.25,abs(mod(time*.93,16.)-segment-1.));
   c=mix(vec3(.20,.128,.062)+grain.r*.12,c,fade);
   c+=vec3(.085,.108,.17)*chase*fade;
   if(abs(segment-fault.x)<.1)c*=fault.y;
   c+=vec3(.025,.055,.075)*smoothstep(.1,1.,w.z);
  }
 }else{
  float side=abs(w.x);
  c+=vec3(.48,.159,.036)*exp(-abs(w.z-2.4)*.86)*exp(-abs(side-14.)*.55);
  c+=vec3(.64,.084,.016)*exp(-abs(w.z-5.65)*3.)*exp(-abs(side-16.)*.6);
  vec3 light=w.x<78.?vec3(1.,.102,.04):w.x<140.?vec3(.09,.72,1.):w.x<201.?vec3(.54,.13,1.):vec3(1.,.07,.24);
  float Y=w.x<78.?102.:w.x<140.?128.:w.x<202.?75.:111.;
  if(abs(w.y-Y)<24.)c+=light*(.32*exp(-abs(w.z-6.8)*.7)+.1*exp(-abs(w.z-.2)));
  float spec=pow(max(.0,1.-abs(dot(n,normalize(eye)))),3.);
  c+=spec*vec3(.058,.093,.14);
  if(k==5.||k==6.)c+=vec3(.05,.08,.12)*smoothstep(.2,.83,sin(refl.x*36.)*cos(refl.z*8.));
  if(k==3.||k==4.)c+=vec3(.42,.34,.24)*pow(abs(sin(refl.z*6.+refl.x*3.)),9.);
  if(k==2.||k==0.)c*=.74+grain.g*.8;
 }
 if(dawn>0.){
  vec3 lightDir=normalize(vec3(.58,1.,.14));
  float sunward=max(0.,dot(n,lightDir));
  float glint=pow(max(dot(refl,lightDir),0.),18.);
  c+=dawn*(vec3(.098,.094,.082)+vec3(1.,.68,.37)*(.32*sunward+.49*glint))*(.67+.5*grain.r);
 }
 gl_FragColor=vec4(fog(c,d),1.);
}`
const vertex=`
attribute float kind;
uniform float time;
varying vec3 w;
varying float id;
void main(){
 w=(modelMatrix*vec4(position,1.)).xyz;
 if(kind==7.){
   float gust=sin(time*1.24+w.y*.36)+.33*sin(time*2.45+w.x*.83);
   w.x+=.184*gust;w.z+=.11*gust+.056*sin(time*3.2+w.y*1.33);
 }
 id=kind;
 gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
}`
const road=`
${pavementShadow}
uniform float dawn;
varying vec3 w;
uniform sampler2D stone,rough,mirror;
uniform mat4 reflectMatrix;
uniform float time;
void main(){
 vec4 q=reflectMatrix*vec4(w,1.);
 vec2 uv=q.xy/q.w*.5+.5;
 vec2 p=w.xy*.145;
 float d=length(cameraPosition-w);
 vec2 r=texture2D(rough,p).rg-.5;
 float grain=texture2D(stone,p).r;
 vec2 tile=abs(fract(w.xy*vec2(.44,.72)+vec2(.5*mod(floor(w.y*.72),2.),0.))-.5);
 float gap=smoothstep(.488,.5,max(tile.x,tile.y))*(1.-smoothstep(16.,48.,d));
 float water=smoothstep(.13,.42,texture2D(stone,p*.23).r+grain*.3);
 vec2 ripple=r*(.12+.19*water)+.004*sin(w.xy*4.+time*.36)+.08*(texture2D(rough,p*vec2(1.,3.)+.003*time).rg-.5);
 uv+=ripple*vec2(.28,1.)*(1.-smoothstep(50.,150.,d));
 vec3 c=vec3(0.);
 for(int i=-3;i<=3;i++) c+=texture2D(mirror,uv+vec2(0.,float(i)*(.002+.004*water))).rgb/7.;
 vec3 base=vec3(.06,.096,.145)*(.4+grain*2.);
 c=mix(base,c,.79-water*.28);
 vec2 cell=floor(w.xy*1.9);
 float rnd=fract(sin(dot(cell,vec2(13.15,14.23)))*2736.67);
 float age=fract(time*.94+rnd);
 float ring=abs(length(fract(w.xy*1.9)-.5)-age*.385);
 c+=vec3(.12,.16,.24)*(1.-smoothstep(.006,.028,ring))*(1.-age)*step(.66,rnd)*(1.-smoothstep(6.,23.,d));
 c+=vec3(.135,.063,.016)*exp(-abs(w.y)*.55)*step(abs(w.x),11.)*(1.-smoothstep(-17.,-5.,cameraPosition.y));
 c+=vec3(.21,.09,.02)*exp(-abs(abs(w.x)-11.6)*1.25)*exp(-abs(mod(w.y+8.5,5.)-2.5))*step(w.y,46.);
 float rr=length(w.xy-vec2(0.,70.));
 c+=vec3(.18,.098,.016)*exp(-abs(rr-9.5)*1.2);
 c*=1.-.38*exp(-max(0.,abs(w.y)-1.)*4.)*step(abs(w.x),12.)*(1.-smoothstep(-17.,-5.,cameraPosition.y));
 c*=.7+grain*.85;
 // Wet waterfront road, reflected lane lights and two-way traffic.
 float lane=w.y-(68.+.061*(w.x-70.)+4.*sin(w.x*.051));
 float quay=smoothstep(16.,38.,w.x)*(1.-smoothstep(188.,209.,w.x));
 float asphalt=1.-smoothstep(4.85,5.1,abs(lane));
 c=mix(c,c*.45+vec3(.051,.082,.113)*grain,quay*asphalt);
 c+=quay*vec3(.7,.68,.55)*(.62*exp(-abs(abs(lane)-4.7)*12.)+.33*exp(-abs(lane)*7.)*step(3.,mod(w.x,6.)));
 float lamp=length(vec2(mod(w.x+4.,8.)-4.,(abs(lane)-5.55)*.58));
 c+=vec3(.65,.32,.064)*exp(-lamp*.89)*quay;
 for(int side=-1;side<=1;side+=2){
  float f=float(side);
  float cycle=mod(w.x-f*time*(4.+f*.84),29.);
  float dx=min(abs(cycle-15.),abs(cycle-6.));
  vec2 dcar=vec2(dx,lane-f*2.2);
  float car=(1.-smoothstep(1.72,1.93,dx))*(1.-smoothstep(.78,.9,abs(dcar.y)));
  c=mix(c,vec3(.18,.23,.28)*(.53+.51*step(1.,dx)),car*quay);
  float front=sign(cycle-(cycle>10.5?15.:6.))*f;
  vec3 bulb=front>0.?vec3(.85,.85,.7):vec3(.92,.09,.026);
  c+=bulb*quay*exp(-2.4*length(vec2(dx-1.7,abs(dcar.y)-.5)));
 }
 for(int k=0;k<3;k++){
  vec2 loc=k==0?vec2(46.,97.):k==1?vec2(108.,123.):vec2(157.,90.);
  vec3 tone=k==0?vec3(.82,.16,.022):k==1?vec3(.025,.45,.84):vec3(.43,.05,.82);
  vec2 q=w.xy-loc;
  float fade=exp(-.064*abs(q.y))*step(0.,-q.y)*smoothstep(6.,15.,w.y-51.);
  c+=tone*fade*(.56*exp(-abs(abs(q.x)-6.)*1.4)+.16*exp(-abs(q.x)*.08));
 }

 c*=1.-gap*.68;
 // Occlude pavement light while retaining the reflected lamps.
 c*=1.-.46*shadeAt(w);
 float channel=abs(abs(w.x)-10.14);
 c+=vec3(.38,.18,.058)*exp(-channel*4.)*smoothstep(-15.,-12.,w.y)*(1.-smoothstep(59.,64.,w.y));
 c+=dawn*vec3(.20,.154,.118)*(.62+grain);
 gl_FragColor=vec4(mix(c,mix(vec3(.22,.32,.43),vec3(.94,.76,.62),dawn),smoothstep(90.-45.*dawn,310.-90.*dawn,d)),1.);
}`
const sky=`
uniform float dawn;
varying vec3 w;
uniform sampler2D stone;
uniform float time;
void main(){
 vec3 v=normalize(w-cameraPosition);
 vec2 p=v.xy/max(.1,abs(v.z)+.12)*.27+time*.0008;
 float cloud=texture2D(stone,p).r+texture2D(stone,p*.22).r;
 vec3 c=mix(vec3(.395,.524,.68),vec3(.018,.04,.104),smoothstep(-.12,.65,abs(v.z)));
 c*=.48+cloud*.93;
 if(dawn>0.){
  vec3 dir=normalize(vec3(.58,1.,.018+.122*dawn));
  float r=length(v-dir);
  vec3 skyDay=mix(vec3(1.,.75,.52),vec3(.36,.65,.94),smoothstep(.0,.47,v.z));
  skyDay+=vec3(1.,.83,.60)*(.39*exp(-5.*r)+.54*exp(-17.*r)+.94*(1.-smoothstep(.014,.018,r)));
  c=mix(c,skyDay*(.81+.26*cloud),dawn);
 }
 gl_FragColor=vec4(c,1.);
}`
export async function createCity(canvas){
 const loader=new T.TextureLoader()
 const tex=async path=>{const t=await loader.loadAsync(path); t.wrapS=t.wrapT=T.RepeatWrapping;return t}
 const texture=(key,width)=>tex('/'+key+'-'+width+'.webp?v=fast28')
 const [buf,stone,rough,...posters]=await Promise.all([
  model('afterhours'),texture('stone',768),texture('rain-normal',768),
  tex('/passes.webp?v=fast28'),tex('/register.webp?v=fast28')
 ])
 // Keep the same texture objects for all shader uniforms, including the train.
 if(!matchMedia('(max-width: 820px), (pointer:coarse)').matches){
  for(const [key,target] of [['stone',stone],['rain-normal',rough]]){
   texture(key,1536).then(full=>{
    target.image=full.image
    target.needsUpdate=true
   }).catch(error=>console.warn('Texture upgrade failed',key,error))
  }
 }
 let stamp=performance.now()
 const checkpoint=async label=>{
  performance.measure('Gyanith '+label,{start:stamp})
  if(performance.now()-stamp>6)await new Promise(resolve=>setTimeout(resolve,0))
  stamp=performance.now()
 }
 const scene=new T.Scene(),renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:false,powerPreference:'high-performance'})
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.shadowMap.autoUpdate=false
 const camera=new T.PerspectiveCamera(53,1,.024,640),ref=camera.clone()
 const mirror=new T.WebGLRenderTarget(1,1)
 const rt=new T.WebGLRenderTarget(1,1,{generateMipmaps:true,minFilter:T.LinearMipMapLinearFilter})
 const uniforms={dawn:{value:0},arrival:{value:8},fault:{value:new T.Vector2(-1,1)},stone:{value:stone},rough:{value:rough},time:{value:0},mirror:{value:mirror.texture},reflectMatrix:{value:new T.Matrix4()}}
 const shader=fragmentShader=>new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader,side:T.DoubleSide})
 const material=shader(surface),objects={}
 await checkpoint("WebGL context and materials")
 const length=new Uint32Array(buf,0,1)[0],meta=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,length)))
 let at=length+4
 for(const [name,n,count] of meta){
  const a=new T.InterleavedBuffer(new Float32Array(buf,at,n*4),4);at+=n*16
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.InterleavedBufferAttribute(a,3,0))
  g.setAttribute('kind',new T.InterleavedBufferAttribute(a,1,3))
  g.setIndex(new T.BufferAttribute(new Uint32Array(buf,at,count),1));at+=count*4
  if(name.startsWith('Orbit')||name==='Core')g.translate(0,-70,-7)
  if(name.startsWith('Installations '))continue
  if(name==='Midtown'){
   // Preserve the two towers but clear the existing rail easement.
   for(let i=0;i<n;i++){
    const off=i*4
    if(a.array[off]>12&&a.array[off]<56&&a.array[off+1]>24){
     a.array[off]+=127;a.array[off+1]-=52
    }
   }
  }
  if(['Pit','Pit interior','GAMING','Detail Pit','Screen Pit1','Screen Pit-1','Billiards'].includes(name)){
   g.translate(-160,-75,0);g.rotateZ(-1.11);g.translate(160,94,0)
  }
  const mesh=new T.Mesh(g,material);objects[name]=mesh;scene.add(mesh)
  mesh.castShadow=['Title','Hydraulics','Streetscape','Lanterns','Esplanade'].includes(name)
  if(name.startsWith('Orbit')||name==='Core')mesh.position.set(0,70,7)
 }
 const floor=new T.Mesh(new T.PlaneGeometry(1000,1000),shader(road))
 floor.material.lights=true
 floor.material.uniforms={...T.UniformsUtils.clone(T.UniformsLib.lights),...uniforms}
 floor.receiveShadow=true
 await checkpoint("city geometry")
 const arcade=buildArcade(scene)
 await checkpoint("arcade")
 const clouds=new T.Mesh(new T.SphereGeometry(500,32,18),shader(sky))
 scene.add(floor,clouds)
 const post=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,2)
 const lens=makeLens(rt,camera)
 post.add(lens.quad)
 // Rain and the finale use actual world-space particles.
 const drops=new Float32Array(3550*6)
 for(let i=0;i<drops.length;i+=6){
  const x=Math.random()*48-24,y=Math.random()*48-24,z=Math.random()*24
  drops.set([x,y,z,x+.052,y,z+.16+Math.random()*.20],i)
 }
 const line=new T.BufferGeometry();line.setAttribute('position',new T.BufferAttribute(drops,3))
 const rain=new T.LineSegments(line,new T.LineBasicMaterial({color:0xb7d7ef,transparent:true,opacity:.29,depthWrite:false}));scene.add(rain)
 const fireworks=Array.from({length:7},(_,i)=>{
  const g=new T.BufferGeometry(),points=new Float32Array(420)
  g.setAttribute('position',new T.BufferAttribute(points,3))
  const burst=new T.Points(g,new T.PointsMaterial({color:[0xffce78,0xff6b7b,0x96ecff][i%3],size:.83,transparent:true,depthWrite:false}))
  burst.frustumCulled=false;burst.position.set(82+i*31,121,43+i%3*12);scene.add(burst);return burst
 })
 // Soft lamp halos and volumetric stage spill
 const pad=document.createElement('canvas');pad.width=pad.height=128
 const ctx=pad.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64)
 for(const [p,a] of [[0,1],[.038,.74],[.11,.34],[.25,.14],[.46,.057],[1,0]])grad.addColorStop(p,'rgba(255,255,255,'+a+')')
 ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
 const halo=new T.CanvasTexture(pad)
 function glow(x,y,z,d,color=0xffad57,opacity=.67){
  const s=new T.Sprite(new T.SpriteMaterial({map:halo,color,opacity,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  s.position.set(x,y,z);s.scale.set(d,d,1);scene.add(s);return s
 }
 for(const s of [-1,1]){
  for(let i=0;i<11;i++)glow(11.7*s,-6+i*5,.95,3)
  for(const y of [16,29,42])glow(10.4*s,y-.15,6.5,7)
  for(const k of [3,4,5]){
   const color=districts[k][4]
   glow(...world(k,s*13,-4,7),9,color)
   for(let i=0;i<5;i++)glow(...world(k,7*s,-16.2+i*3,.95),3,color)
  }
 }
 const beams=[]
 for(let j=0;j<10;j++){
  const cone=new T.Mesh(new T.ConeGeometry(3.4,40,24,1,true),new T.ShaderMaterial({
   vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 v;void main(){gl_FragColor=vec4(.57,.78,1.,pow(v.y,2.)*.23);}',
   transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending
  }))
  cone.geometry.translate(0,-20,0)
  cone.position.set(...world(2,-22+j*5,-3,18))
  glow(...world(2,-22+j*5,-3.4,17.8),8,0xbedfff)
  scene.add(cone);beams.push(cone)
 }


 await checkpoint("particles and lighting")
 const updateRail=createRail(scene,objects,stone,glow)
 await checkpoint("viaduct and labels")
 const signs=signage(scene,camera,renderer,posters)
 await checkpoint("signage")
 const life=streetLife(scene,glow)
 let failure=-1,segment=0,scheduled=4,previous=0
 let width,height,shadowReady=false
 await checkpoint("street life")
 let first=true
 draw.installTrain=updateRail.install
 return draw
 function draw(p,look,t,stop){
  const start=first?performance.now():0
  uniforms.dawn.value=p[8]??0
  const [x,y,z,tx,ty,tz]=p
  if(width!==innerWidth||height!==innerHeight){
   width=innerWidth;height=innerHeight
   const ratio=Math.min(Math.max(devicePixelRatio,1.2),1.6,Math.sqrt((width<760?600000:1680000)/(width*height)))
   const a=Math.round(width*ratio),b=Math.round(height*ratio)
   renderer.setSize(a,b,false);mirror.setSize(Math.ceil(a*.58),Math.ceil(b*.58));rt.setSize(a,b)
  }
  const aspect=width/height
  const aim=V(tx-x,ty-y,tz-z).applyAxisAngle(V(0,0,1),look)
  for(const cam of [camera,ref]){
   const sign=cam===ref?-1:1
   cam.aspect=aspect;cam.fov=p[6]||53;cam.updateProjectionMatrix()
   cam.position.set(x,y,z*sign);cam.up.set(0,0,sign)
   cam.lookAt(x+aim.x,y+aim.y,sign*(z+aim.z));cam.updateMatrixWorld()
  }
  for(const k of [3,4,5]){
   const [u,v]=local(k,x,y),[,,a,name]=districts[k]
   const opening=T.MathUtils.smoothstep(v,-15,-3)*(1-T.MathUtils.smoothstep(Math.abs(u),4,10))
   for(const s of [-1,1])objects['Screen '+name+s].position.set(4*s*opening*Math.cos(a),4*s*opening*Math.sin(a),0)
  }
  signs(t,stop);life(t,camera,stop)
  if(!t||t<previous){failure=-1;scheduled=t+4}
  if(t>scheduled){failure=t;scheduled=t+5+Math.random()*10;segment=Math.floor(Math.random()*7)}
  previous=t
  const elapsed=t-failure
  uniforms.fault.value.set(segment,elapsed<.32?.69+.31*Math.abs(Math.cos(elapsed*18)):1)
  objects.Core.rotation.z=.28*Math.sin(t*.59)
  const level=aspect<1?10.3:7
  objects.Core.position.z=level+.12*Math.sin(t*1.4)
  for(let i=0;i<3;i++)objects['Orbit'+i].position.z=level
  beams.forEach((beam,i)=>beam.rotation.z=.65*Math.sin(i*1.5+t*.64))
  clouds.position.copy(camera.position)
  uniforms.time.value=t
  uniforms.arrival.value=t&&stop===0?T.MathUtils.clamp(8.6-z*.33,0,8):8
  uniforms.reflectMatrix.value.multiplyMatrices(ref.projectionMatrix,ref.matrixWorldInverse)
  objects.Title.position.z=-5*T.MathUtils.smoothstep(y,-17,-5)
  objects.Hydraulics.position.z=objects.Title.position.z;objects.Hydraulics.visible=objects.Title.visible=y< -5
  for(const k of ["Core","Orbit0","Orbit1","Orbit2"])objects[k].visible=y>-3
  const railProgress=p[7]??(stop===9?3:0)
  const aboard=updateRail(railProgress,t,camera)
  if(first)performance.measure("Gyanith first camera and rail",{start})
  const gpuStart=first?performance.now():0
  arcade(t)
  lens.focus.value=stop===9?aim.length():focusDistance(railProgress,aim.length())
  for(let i=0;i<3;i++)objects['Orbit'+i].rotation.set(.12+.24*i+.12*Math.sin(t*.63+i),t*.18+i,.28*Math.sin(t*.43+i*2))
  rain.position.set(x+Math.sin(t*.7)*.78,y,z-4-(t*9%9))
  const indoors=[3,4,5].some(k=>{const [u,v]=local(k,x,y);return Math.abs(u)<20&&v>-.6&&v<26})
  rain.visible=z<25&&!indoors&&!aboard
  fireworks.forEach((burst,j)=>{
   burst.visible=z>24&&x>80&&stop===9&&uniforms.dawn.value<.5
   if(!burst.visible)return
   const f=(t*.52+j*.371)%1
   burst.material.opacity=1-f*f
   const a=burst.geometry.attributes.position
   for(let i=0;i<a.count;i++){
    const r=(1-(1-f)**3)*(9+i%9),s=i*2.4
    a.setXYZ(i,r*Math.cos(s)*Math.sin(i),r*Math.sin(s)*Math.sin(i),r*Math.cos(i)-13*f*f)
   }
   a.needsUpdate=true
  })
  const raining=rain.visible;rain.visible=false
  // Only one shadow pass per frame, shared by the mirror and main cameras.
  renderer.shadowMap.needsUpdate=!shadowReady||(!aboard&&y<44)
  shadowReady=true
  floor.visible=false
  if(!aboard||railProgress>1.52){renderer.setRenderTarget(mirror);renderer.render(scene,ref)}
  floor.visible=true;rain.visible=raining
  renderer.setRenderTarget(rt);renderer.render(scene,camera)
  renderer.setRenderTarget(null);renderer.render(post,ortho)
  if(first){first=false;performance.measure("Gyanith first render and shader setup",{start:gpuStart})}
 }
}

