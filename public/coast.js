// A seeded skyline, elevated railway and palms drawn in festival colours.
// One reusable canvas texture, with no network artwork or continuous redraw.
let cached
export function coast(canvas,index=1){
 if(!canvas)return
 const w=canvas.width=2000,h=canvas.height=840
 const c=canvas.getContext('2d')
 if(cached?.index===index){c.drawImage(cached.image,0,0);return}
 let seed=index*857+2027
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const ink='#22132c',dark='#381d42'
 const rect=(x,y,a,b,col)=>{c.fillStyle=col;c.fillRect(x,y,a,b)}
 function path(col,...pts){
  c.beginPath()
  for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
  c.closePath();c.fillStyle=col;c.fill()
 }
 function line(color,size,...pts){
  c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
  c.strokeStyle=color;c.lineWidth=size;c.stroke()
 }
 const sky=c.createLinearGradient(0,0,0,h)
 sky.addColorStop(0,['#bfa5f6','#80e4cf','#b09aee','#a8d9f4','#85e5ce'][index])
 sky.addColorStop(.57,['#ffc3ad','#fee4cf','#f9c5f3','#ffe1ce','#ecd4ff'][index])
 sky.addColorStop(.87,'#ff8277')
 rect(0,0,w,h,sky)
 const sun=index%2?1640:334
 c.fillStyle='#fff6d9';c.beginPath();c.arc(sun,476,152,0,Math.PI*2);c.fill()
 for(let i=0;i<10;i++)rect(sun-156,495+i*15,312,i*.82+1,'#ff9b81')
 for(let i=0;i<58;i++){
  const x=random()*2200-100,y=94+random()*418,s=32+random()*225
  path('#fffdf03d',x-s,y,x-s*.24,y-2,x,y-8,x+s,y-4,x+s*.4,y)
 }
 for(let i=0;i<13;i++){
  const x=(index%2?300:1740)+random()*325-175,y=192+random()*160,s=4+random()*12
  line(dark,2.5,x-s,y-s*.48,x,y,x+s*.85,y-s*.77)
 }
 // Hills and rooflines recede in four colour planes toward the estuary.
 for(let j=0;j<3;j++){
  const hill=[]
  for(let x=-15;x<=2030;x+=18)hill.push(x,524+j*54+34*Math.sin(x*.007+j)+25*Math.cos(x*.012+j)+random()*12)
  path(['#d18598','#b96884','#955079'][j],-20,840,...hill,2030,840)
 }
 for(let j=0;j<2;j++)for(let x=0;x<w;){
  const size=18+random()*58,y=618+62*j-random()*(65+167*Math.pow(Math.abs(x/1000-1),3))
  const col=j?'#563055':'#7e4268'
  rect(x,y,size,840-y,col)
  rect(x+size*.1,y-8,size*.51,14,col)
  if(random()>.73)rect(x+size*.26,y-45,3,47,col)
  for(let yy=y+11;yy<732;yy+=16)for(let xx=x+5;xx<x+size-8;xx+=12)
   if(random()>.56)rect(xx,yy,7,5,random()>.8?'#fbe6ac':'#e48789')
  x+=size+random()*8
 }
 rect(0,697,w,143,'#553050')
 for(let i=0;i<310;i++)rect(random()*w,700+random()*134,random()*104,random()*4,'#f5848188')
 for(let x=-26;x<w;x+=165){
  path(dark,x,714,x+70,714,x+48,756,x+45,840,x+22,840,x+21,756)
  for(let i=0;i<5;i++)rect(x+22,757+i*16,3,7,'#925472')
 }
 rect(0,696,w,26,ink);rect(0,703,w,3,'#ff927e')
 for(let x=0;x<w;x+=35)rect(x,675,3,24,ink)
 rect(0,675,w,3,dark)
 // Curved nose, two-tone coaches and a separate dark window ribbon.
 const start=425+index*52
 for(let j=0;j<5;j++){
  const x=start+181*j,d=j===4?65:0
  rect(x+8,627,152,10,dark);rect(x-8,646,16,35,ink)
  c.fillStyle='#ff907e';c.beginPath();c.roundRect(x,633,175,55,8);c.fill()
  if(d)path('#ff907e',x+146,633,x+178,635,x+225,675,x+234,686,x+143,686)
  rect(x,645,175,26,ink);rect(x,677,175,6,'#ffe9cc')
  if(d)path(ink,x+168,645,x+186,645,x+216,671,x+167,671)
  for(let i=0;i<8;i++)rect(x+8+21*i,649,15,16,i%3?'#aff7db':'#ffdbc3')
  for(const a of [16,135])rect(x+a,688,28,9,ink)
 }
 for(const sign of [-1,1]){
  c.save();c.translate(sign===1?70:1930,840);c.scale(sign,1)
  for(const [x,y,scale] of [[0,0,1],[125,35,.62],[-84,22,1.26]]){
   c.save();c.translate(x,y);c.scale(scale,scale)
   path(ink,-24,0,17,-258,56,-415,69,-412,40,-259,16,0)
   c.translate(62,-410)
   for(let i=0;i<11;i++){
    c.save();c.rotate(i*.53-.85)
    const len=100+random()*93
    const leaf=[0,0,len*.38,-30,len*.74,-14,len,34]
    for(let k=10;k>=1;k--){
     const u=k/11
     leaf.push(len*u,42*u*u-6,len*u-4,42*u*u-17)
    }
    path(ink,...leaf);c.restore()
   }
   c.restore()
  }
  c.restore()
 }
 const fade=c.createLinearGradient(0,733,0,840)
 fade.addColorStop(0,'#22132c00');fade.addColorStop(1,ink)
 rect(0,733,w,107,fade)
 for(let i=0;i<46000;i++)rect(random()*w,random()*820,1.4,1.4,i%2?'#ffffff23':'#33133613')
 const image=document.createElement('canvas');image.width=w;image.height=h
 image.getContext('2d').drawImage(canvas,0,0);cached={image,index}
}
