import sharp from 'sharp'
import {Storage} from 'node-appwrite'
import {InputFile} from 'node-appwrite/file'
import {randomBytes} from 'node:crypto'

export const bucketId='festival-media'
export const storedAsset=id=>/^pic_[a-f0-9]{24}$/.test(id||'')
export async function renderPhoto(bytes,portrait){
 const invalid={code:400,msg:'Use a still JPG, PNG or WebP up to 16 MB and 24 megapixels.'}
 if(!bytes?.length||bytes.length>16_000_000)throw invalid
 try{
  const image=sharp(bytes,{limitInputPixels:24_000_000,failOn:'error'})
  const info=await image.metadata()
  if(!['webp','jpeg','png'].includes(info.format)||info.pages>1||info.depth!=='uchar'||Math.max(info.width,info.height)>16383)throw invalid
  // Retain every oriented sRGB pixel in the private master. Display copies
  // are encoded losslessly at their intended dimensions, without EXIF/GPS.
  const encode=p=>p.webp({lossless:true,effort:5}).timeout({seconds:20}).toBuffer()
  const master=await encode(image.clone().autoOrient())
  const fit=width=>Math.max(info.width,info.height)<=width?master:encode(image.clone().autoOrient().resize({width,height:width,fit:'inside',withoutEnlargement:true}))
  const display=await fit(portrait?768:1800)
  const thumb=portrait?await fit(320):null
  return {master,display,thumb}
 }catch{throw invalid}
}
export async function storePhoto(client,bytes,portrait){
 const storage=new Storage(client)
 const id='pic_'+randomBytes(12).toString('hex')
 const {master,display,thumb}=await renderPhoto(bytes,portrait)
 const files=[[id,display]]
 if(master!==display)files.push([id+'_full',master])
 if(thumb&&thumb!==display)files.push([id+'_sm',thumb])
 const done=[]
 try{
  for(const [fileId,buffer] of files){
   await storage.createFile({bucketId,fileId,file:InputFile.fromBuffer(buffer,fileId+'.webp'),permissions:[]})
   done.push(fileId)
  }
 }catch(err){
  await Promise.allSettled(done.map(fileId=>storage.deleteFile({bucketId,fileId})))
  throw {code:503,msg:'Photo upload failed. Check the festival-media bucket and file permissions.'}
 }
 return {asset:id,thumbnail:!!thumb&&thumb!==display}
}
export async function loadPhoto(client,id,small){
 return Buffer.from(await new Storage(client).getFileView({bucketId,fileId:id+(small?'_sm':'')}))
}
