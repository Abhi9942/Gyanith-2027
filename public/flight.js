import T from './three-170.js?v=summit16'
// Paths use campus coordinates: east, north, height, followed by the point of interest.
export function flight(a,b,path,initialLook){
 const end=i=>path(i).at(-1)
 const wing=i=>i===6?4:i
 const pair=(x,y,mid)=>[end(x),...mid,end(y)]
 function trip(x,y){
  if(x===y)return [end(x)]
  if(x===0)return [...path(0).reverse(),...trip(1,y).slice(1)]
  if(y===0)return trip(y,x).reverse()
  if(x===1)return path(y)
  if(y===1)return path(x).reverse()
  if(x===6||y===6){
   const stairs=path(6).slice(path(4).length)
   return [...(x===6?[...stairs].reverse():[]),...trip(wing(x),wing(y)),...(y===6?stairs:[])]
  }
  if(x===3&&y===4)return pair(x,y,[[3,84,8,5,119,6],[12,71,17,17,101,4],[24,61,13,32,95,5],[33,61,6,36,94,5]])
  if(x===4&&y===5)return pair(x,y,[[31,61,8,24,92,5],[17,57,16,2,75,2],[-1,57,18,-27,67,3],[-20,63,11,-54,65,4],[-43,65,5,-86,65,6]])
  if(x===5&&y===2)return pair(x,y,[[-53,62,8,-82,70,5],[-38,57,15,-46,79,3],[-16,54,20,4,76,3],[7,55,18,35,72,4],[31,60,12,48,91,5],[53,60,8,72,86,6],[69,58,5,76,86,6]])
  if(x===4&&y===2)return pair(x,y,[[43,61,6,42,93,5],[55,60,10,66,87,4],[68,58,6,76,86,6]])
  if(x===3&&y===5)return pair(x,y,[[-4,84,9,-6,111,6],[-14,72,14,-42,85,4],[-30,65,9,-66,66,5],[-45,65,5,-86,65,5]])
  if(x===3&&y===2)return pair(x,y,[[9,76,13,11,112,6],[28,61,18,36,93,5],[49,58,13,68,86,6],[67,58,6,76,86,6]])
  return trip(y,x).reverse()
 }
 const keys=trip(a,b)
 const positions=keys.map(p=>new T.Vector3(...p.slice(0,3)))
 const eyes=new T.CatmullRomCurve3(positions,false,'centripetal')
 eyes.arcLengthDivisions=400
 // Interpolate the viewing direction independently to avoid sudden turns as targets cross.
 let prev=0
 const bearings=keys.map(([x,y,z,u,v,w],i)=>{
  let yaw=Math.atan2(u-x,v-y)-(i?0:initialLook)
  if(i)yaw=prev+Math.atan2(Math.sin(yaw-prev),Math.cos(yaw-prev))
  prev=yaw
  return new T.Vector3(yaw,Math.atan2(w-z,Math.hypot(u-x,v-y)),i)
 })
 const view=new T.CatmullRomCurve3(bearings,false,'catmullrom',.39)
 const distance=eyes.getLength()
 return {duration:Math.min(8900,1700+distance*44),sample(t){
  const eased=t*t*(3-2*t)
  const u=eyes.getUtoTmapping(eased)
  const {x,y,z}=eyes.getPoint(u),{x:yaw,y:pitch}=view.getPoint(u)
  return [x,y,z,x+20*Math.sin(yaw),y+20*Math.cos(yaw),z+20*Math.tan(pitch)]
 }}
}
