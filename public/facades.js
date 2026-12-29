// Preserve the seeded draw order, including the random state used by the next model.
export function paintFacade(canvas,core,mobile,seed){
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const w=768,h=1536,scale=mobile?.5:1
 canvas.width=w*scale;canvas.height=h*scale
 const c=canvas.getContext('2d')
 c.scale(scale,scale)

 c.fillStyle='#272729';c.fillRect(0,0,w,h)
 for(let i=0;i<850;i++){
 let x=Math.floor(rand()*24)*32,y=Math.floor(rand()*48)*32,a=32*Math.ceil(rand()*4),b=32*Math.ceil(rand()*8)
 let l=20+Math.floor(rand()*36)
 c.fillStyle='rgb('+l+','+l+','+(l+2)+')';c.fillRect(x,y,a,b)
 c.strokeStyle='#0b0a0b';c.strokeRect(x,y,a,b)
 c.fillStyle='#aaaaaa44';c.fillRect(x,y,a,1)
 if(rand()<.5){c.fillStyle='#09090a99';c.fillRect(x+4,y,6,b)}
 }
 for(let i=0;i<(mobile?12500:42000);i++){
 c.fillStyle=rand()<.5?'#ffffff15':'#00000044';c.fillRect(rand()*w,rand()*h,rand()*3,rand()*5)
 }
 for(let i=0;i<250;i++){
 let x=rand()*w,y=rand()*h
 c.fillStyle='#08080866';c.fillRect(x,y,2,rand()*320)
 }
 for(let i=0;i<(core?82:112);i++){
 let x=Math.floor(rand()*12)*64,y=Math.floor(rand()*95)*16
 c.fillStyle='#0c0c0e';c.fillRect(x,y,64,12)
 for(let j=0;j<8;j++)if(rand()<.55){c.fillStyle=rand()<.5?'#ffe0b5':'#99836f';c.fillRect(x+j*8+1,y+4,4,4)}
 }
 if(!core)for(let i=0;i<4;i++){
 let x=rand()*w,y=rand()*h;c.fillStyle='#160707';c.fillRect(x,y,11,170)
 c.shadowBlur=13;c.shadowColor='red';c.fillStyle='#ff3921';c.fillRect(x+3,y+9,4,143);c.shadowBlur=0
 }
 return seed
}
if(typeof document==='undefined'){
 self.onmessage=({data:{core,mobile,seed}})=>{
  const canvas=new OffscreenCanvas(1,1)
  const next=paintFacade(canvas,core,mobile,seed)
  const bitmap=canvas.transferToImageBitmap()
  self.postMessage({bitmap,next},[bitmap])
 }
}
