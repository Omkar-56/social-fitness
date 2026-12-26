import {supabase} from '../../lib/supabase'

async function checked(query){
  const {data,error}=await query
  if(error)throw error
  return data
}
export function listGroups(){
  return checked(supabase.from('fitness_groups')
    .select('id,name,invite_code,group_members(user_id,nickname)').order('created_at',{ascending:false}))
}

export function enterGroup({nickname,name,code}){
  return checked(supabase.rpc('enter_group',{
    nickname_input:nickname.trim(),group_name:name?.trim()||null,code:code?.trim().toUpperCase()||null
  }))
}

export const pageSize=8
export function feed(groupId,limit,idsOnly=false){
  return checked(supabase.from('group_posts').select(idsOnly?'id':'id,user_id,created_at,body,badge,photo')
    .eq('group_id',groupId).order('created_at',{ascending:false}).order('id',{ascending:false}).limit(limit+1))
}
export function publish(groupId,post){
  return checked(supabase.from('group_posts').insert({
    group_id:groupId,body:post.text.trim(),photo:post.photo||null,badge:post.badge||null
  }).select('id,user_id,created_at,body,badge,photo').single())
}

export function removePost(groupId,id){
  return checked(supabase.from('group_posts').delete().eq('group_id',groupId).eq('id',id).select('id').single())
}

// Decode locally and export just the pixels. The original file and its location
// metadata never enter the post. Keep the preview identical to the shared JPEG.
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
