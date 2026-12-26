import {useState,useEffect,useRef} from 'react'
import {Check,Copy,Plus,RefreshCw,Trash2,Users} from 'lucide-react'
import {Back,Button,Sheet} from '../../components/index.jsx'
import {Composer,Win} from './Composer'
import {WeeklyGoal} from './WeeklyGoal'
import {feed,removePost,pageSize,react} from './api'

const reactions=[['cheer','👏','Cheer'],['love','❤️','Love'],['strong','💪','Strong']]
function Reactions({row,owner,refresh}){
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState(false)
  const list=row.group_reactions||[]
  const mine=list.find(r=>r.user_id===owner)?.kind
  async function choose(kind){
    if(busy)return
    setBusy(true)
    setError(false)
    try{
      await react(row.id,owner,mine,kind)
    }catch{setError(true)}
    finally{await refresh(true);setBusy(false)}
  }
  return <>
    <div className="reactions" role="group" aria-label="React to this win" aria-busy={busy}>
      {reactions.map(([kind,emoji,label])=>{
        const count=list.filter(r=>r.kind===kind).length
        return <button key={kind} disabled={busy} aria-pressed={mine===kind} aria-label={label+', '+count}
          title={mine===kind?'Remove reaction':label} onClick={()=>choose(kind)}>
          <span aria-hidden="true">{emoji}</span>{count||label}
        </button>
      })}
    </div>
    {error&&<p className="error" role="alert">Couldn’t update your reaction. Check the feed and try again.</p>}
  </>
}

const when=value=>new Date(value).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short'})
export function Feed({group,owner,progress,initial,back,refreshMembers}){
  const [view,setView]=useState(initial?'compose':'')
  const [badge,setBadge]=useState(initial)
  const [posts,setPosts]=useState(null)
  const [limit,setLimit]=useState(pageSize)
  const [error,setError]=useState('')
  const [copied,setCopied]=useState('')
  const [deleting,setDeleting]=useState(false)
  const [pending,setPending]=useState(null)
  const [goalRefresh,setGoalRefresh]=useState(0)
  const revision=useRef(0)
  const members=group.group_members
  const nickname=id=>members.find(m=>m.user_id===id)?.nickname||'Group member'
  const visible=useRef([])
  visible.current=posts||[]
  async function refresh(checkOnly=false){
    const index=++revision.current
    try{
      if(checkOnly){
        // Posts are immutable. Avoid downloading private photos again on every poll.
        const ids=await feed(group.id,limit,true)
        if(index!==revision.current)return
        if(ids.length===visible.current.length&&ids.every((r,i)=>r.id===visible.current[i].id)){
          const byPost=new Map(ids.map(row=>[row.id,row.group_reactions]))
          setPosts(previous=>previous?.map(post=>({...post,group_reactions:byPost.get(post.id)}))||[])
          setError('')
          return
        }
      }
      const updated=await feed(group.id,limit)
      if(index!==revision.current)return
      setPosts(updated)
      setError('')
    }catch{if(index===revision.current)setError('Couldn’t refresh the group. Try again.')}
  }
  function refreshGroup(checkOnly=false){
    refresh(checkOnly)
    refreshMembers()
    setGoalRefresh(n=>n+1)
  }
  useEffect(()=>{
    refresh()
    const update=()=>{if(!document.hidden)refreshGroup(true)}
    const timer=setInterval(update,30000)
    window.addEventListener('focus',update)
    return ()=>{revision.current++;clearInterval(timer);window.removeEventListener('focus',update)}
  },[group.id,limit])
  async function copy(){
    try{await navigator.clipboard.writeText(group.invite_code);setCopied('Copied')}
    catch{setCopied('Select the code above to copy it.')}
  }
  function close(){
    setView('')
    setPending(null)
    setCopied('')
    setBadge(null)
  }
  async function remove(){
    setDeleting(true)
    try{
      await removePost(group.id,pending)
      revision.current++
      setPosts(previous=>previous.filter(r=>r.id!==pending))
      close()
      refresh()
    }catch{close();setError('Couldn’t delete this win. Please try again.')}
    finally{setDeleting(false)}
  }
  function posted(post){
    revision.current++
    setPosts(previous=>[post,...(previous||[])])
    setError('')
    close()
  }
  return <>
    <header className="flex justify-between items-center"><Back onClick={back}/><strong>Private group</strong>
      <button className="round" onClick={()=>refreshGroup()} aria-label="Refresh posts"><RefreshCw size={18}/></button>
    </header>
    <h1 className="display group-name">{group.name}<span className="text-lime">.</span></h1>
    <button className="roster" onClick={()=>setView('info')}>
      <Users size={17}/>{members.length} {members.length===1?'member':'members'} <span>Invite friends</span>
    </button>
    <WeeklyGoal key={group.id} groupId={group.id} refreshKey={goalRefresh}/>
    <Button icon={Plus} onClick={()=>setView('compose')}>Share a win</Button>
    <h2 className="mt-6">Group wins</h2>
    {error&&<p className="error" role="alert">{error}</p>}
    {!posts&&!error&&<p role="status">Loading wins…</p>}
    {posts?.length===0&&<div className="first-win"><h3>What went well today?</h3><p>It could be your first 5 km, a progress photo or simply getting started.</p></div>}
    {posts?.slice(0,limit).map(row=><article key={row.id} className="win-card">
      <header><i>{nickname(row.user_id).slice(0,1).toUpperCase()}</i>
        <div><strong>{nickname(row.user_id)}{row.user_id===owner?' (you)':''}</strong><small>{when(row.created_at)}</small></div>
        {row.user_id===owner&&<button aria-label="Delete win" onClick={()=>{setPending(row.id);setView('delete')}}><Trash2 size={17}/></button>}
      </header>
      <Win photo={row.photo} badge={row.badge} text={row.body}/>
      <Reactions row={row} owner={owner} refresh={refresh}/>
    </article>)}
    {posts?.length>limit&&<button className="minor" onClick={()=>setLimit(limit+pageSize)}>Show older wins</button>}
    {view==='compose'&&<Composer group={group} progress={progress} initial={badge} onClose={close} onPosted={posted}/>}
    {view==='info'&&<Sheet title="Invite friends" onClose={close}>
      <p>Send this code privately. Anyone with the code and an account can join and see past wins.</p>
      <div className="invite"><code>{group.invite_code}</code><button className="round" aria-label="Copy invite code" onClick={copy}>{copied==='Copied'?<Check size={18}/>:<Copy size={18}/>}</button></div>
      {copied&&<p role="status">{copied}</p>}
      <h3 className="mt-5">Members</h3>
      {members.map(m=><p key={m.user_id} className="member-name">{m.nickname}{m.user_id===owner?' (you)':''}</p>)}
    </Sheet>}
    {view==='delete'&&<Sheet title="Delete this win?" onClose={()=>{if(!deleting)close()}}>
      <p className="mb-4">The post and any photo will disappear for everyone. Your badge and workout history stay saved.</p>
      <Button icon={Trash2} onClick={remove} busy={deleting}>Delete post</Button>
      <button disabled={deleting} className="minor w-full" onClick={close}>Cancel</button>
    </Sheet>}
  </>
}
