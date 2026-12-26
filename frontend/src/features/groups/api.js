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
