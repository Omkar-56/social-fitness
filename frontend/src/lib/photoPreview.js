// Decode locally and export just the pixels. The original file and its location
// metadata never leave this device. The preview is the exact JPEG sent.
export async function photoPreview(file){
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>12*1024*1024)
    throw Error('Choose a JPG, PNG or WebP image up to 12 MB.')
  let source
  try {source=await createImageBitmap(file)}catch{throw Error('Couldn’t read this photo. Try another image.')}
  try{
    const canvas=document.createElement('canvas')
    const ctx=canvas.getContext('2d',{alpha:false})
    for(const [size,quality] of [[1080,.83],[880,.74],[680,.68],[480,.62]]){
      const scale=Math.min(1,size/Math.max(source.width,source.height))
      canvas.width=Math.max(1,Math.round(source.width*scale))
      canvas.height=Math.max(1,Math.round(source.height*scale))
      ctx.fillStyle='#fefff9'
      ctx.fillRect(0,0,canvas.width,canvas.height)
      ctx.drawImage(source,0,0,canvas.width,canvas.height)
      const jpeg=canvas.toDataURL('image/jpeg',quality)
      if(jpeg.length<=245760)return jpeg
    }
    throw Error('This photo is too large. Try a smaller one.')
  }finally{source.close()}
}
