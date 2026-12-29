import T from './three-170.js?v=summit16'

// Tileable directional machining marks. Pack the surface slope into RG and
// roughness into G on a separate map so normal filtering stays independent.
function brushedMetal() {
  const size=128, normal=new Uint8Array(size*size*4), finish=normal.slice()
  let seed=27
  const noise=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  for(let y=0;y<size;y++){
    const ridge=noise()-.5
    for(let x=0;x<size;x++){
      const i=(x+y*size)*4,grain=noise()-.5
      normal.set([128+grain*10,128+ridge*66+grain*12,252,255],i)
      const value=191+ridge*80+grain*42
      finish.set([value,value,value,255],i)
    }
  }
  function texture(data){
    const t=new T.DataTexture(data,size,size)
    t.wrapS=t.wrapT=T.RepeatWrapping
    t.generateMipmaps=true
    t.minFilter=T.LinearMipmapLinearFilter
    t.magFilter=T.LinearFilter
    t.needsUpdate=true
    return t
  }
  return {normalMap:texture(normal),roughnessMap:texture(finish)}
}

// A low-resolution light probe with cold sky and warm strips from the shops.
// Three prefilters this once. It does not replace the live pavement reflection.
function boulevardProbe(){
  const w=256,h=128,data=new Uint8Array(w*h*4)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const z=Math.sin(Math.PI*(y/h-.5)),a=x/w*Math.PI*2
    const sky=.14+.45*Math.max(0,z)+.28*Math.exp(-10*Math.abs(z))
    const shop=Math.pow(Math.abs(Math.sin(a*6)),24)*Math.exp(-Math.abs(z+.12)*4)
    data.set([Math.min(255,sky*122+215*shop),sky*177+98*shop,sky*255+38*shop,255],(y*w+x)*4)
  }
  const map=new T.DataTexture(data,w,h)
  map.mapping=T.EquirectangularReflectionMapping
  map.needsUpdate=true
  return map
}

export function buildArcade(scene){
  const finish=brushedMetal(),envMap=boulevardProbe()
  const metal=new T.MeshStandardMaterial({...finish,envMap,envMapIntensity:1.45,
    metalness:.82,roughness:.45,normalScale:new T.Vector2(.42,.42)})
  const light=(emissive,intensity)=>new T.MeshStandardMaterial({
    color:0x151a21,emissive,emissiveIntensity:intensity,metalness:.24,roughness:.23
  })
  const gold=light(0xffb660,1.65),ice=light(0x6adeff,1.14)
  const box=new T.BoxGeometry()
  const group=new T.Group(),parts=new Map()
  group.name='Platform lighting'
  scene.add(group)
  function strip(material,x,y,z,width,length,height){
    const matrix=new T.Matrix4().makeScale(width,length,height).setPosition(x,y,z)
    if(!parts.has(material))parts.set(material,[])
    parts.get(material).push(matrix)
  }
  // Keep the light channels flush with the platform and clear of the title lift.
  for(const side of [-1,1])for(let j=0;j<58;j++){
    const x=side*10.14,y=-13+j*1.32
    if(Math.abs(y)<1.7||Math.abs(y-18.6)<1)continue
    strip(metal,x,y,.014,.21,1.27,.032)
    strip(j%5?gold:ice,x,y,.033,.062,j%5?.94:1.15,.012)
  }
  metal.color.setHex(0xd18848)
  for(const [material,matrices] of parts){
    const batch=new T.InstancedMesh(box,material,matrices.length)
    matrices.forEach((matrix,i)=>batch.setMatrixAt(i,matrix))
    batch.receiveShadow=batch.castShadow=material===metal
    group.add(batch)
  }
  return time=>{
    gold.emissiveIntensity=1.65+.12*Math.sin(time*1.4)
    ice.emissiveIntensity=1.14+.1*Math.sin(time*1.4+1)
  }
}
