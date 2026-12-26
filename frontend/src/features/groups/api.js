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

export function groupGoal(groupId,changes={}){
  return checked(supabase.rpc('group_goal',{group_key:groupId,...changes}))
}

export const pageSize=8
export function feed(groupId,limit,idsOnly=false){
  const columns=idsOnly?'id':'id,user_id,created_at,body,badge,photo'
  return checked(supabase.from('group_posts').select(columns+',group_reactions(user_id,kind)')
    .eq('group_id',groupId).order('created_at',{ascending:false}).order('id',{ascending:false}).limit(limit+1))
}
export function react(postId,owner,previous,kind){
  const table=supabase.from('group_reactions')
  if(!previous)return checked(table.insert({post_id:postId,kind}).select('kind').single())
  const change=previous===kind?table.delete():table.update({kind})
  return checked(change.eq('post_id',postId).eq('user_id',owner).select('kind').single())
}
export function publish(groupId,post){
  return checked(supabase.from('group_posts').insert({
    group_id:groupId,body:post.text.trim(),photo:post.photo||null,badge:post.badge||null
  }).select('id,user_id,created_at,body,badge,photo').single())
}

export function removePost(groupId,id){
  return checked(supabase.from('group_posts').delete().eq('group_id',groupId).eq('id',id).select('id').single())
}
