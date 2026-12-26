import {useEffect,useRef,useState} from 'react'
import {ChevronRight,KeyRound,LockKeyhole,Plus,UsersRound} from 'lucide-react'
import {Button,Sheet,Logo} from '../../components/index.jsx'
import {badges} from '../../../../shared/progress'
import {Medal} from '../progress/Badges'
import {listGroups,enterGroup} from './api'
import {Feed} from './Feed'
import './groups.css'

function Entry({mode,close,created}){
  const create=mode==='create'
  const [nickname,setNickname]=useState('')
  const [value,setValue]=useState('')
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const action=create?'Create group':'Join group'
  async function submit(e){
    e.preventDefault()
    if(busy)return
    setBusy(true)
    setError('')
    try{
      const id=await enterGroup({nickname,...(create?{name:value}:{code:value})})
      await created(id)
    }catch(e){
      setError(e.message==='Invalid invite code'?'That code didn’t match a group. Check with your friend and try again.':'Couldn’t open the group. Check your connection and try again.')
    }finally{setBusy(false)}
  }
  return <Sheet title={create?'Create a group':'Join a group'} onClose={()=>{if(!busy)close()}}>
    <form className="compose" onSubmit={submit}>
      <p>{create?'You’ll get a private invite code to send to friends.':'Enter the 12-character code from a friend.'}</p>
      <label>{create?'Group name':'Invite code'}
        <input required value={value} autoComplete="off" maxLength={create?48:12} placeholder={create?'Sunday runners':'AB12CD34EF56'}
          onChange={e=>setValue(create?e.target.value:e.target.value.toUpperCase().replace(/\s/g,''))}/>
      </label>
      <label>Your name in this group
        <input required maxLength={28} value={nickname} placeholder="Nickname" onChange={e=>setNickname(e.target.value)}/>
      </label>
      <p className="text-sm">Members see your group name and the wins you share. Your workout history stays private.</p>
      {error&&<p role="alert" className="error">{error}</p>}
      <Button type="submit" icon={create?Plus:KeyRound} busy={busy}
        disabled={busy||!nickname.trim()||!value.trim()||(!create&&value.trim().length!==12)}>{action}</Button>
    </form>
  </Sheet>
}

export function Groups({owner,progress,account,initial,clearShare,children}){
  const [groups,setGroups]=useState(null)
  const [error,setError]=useState(false)
  const [mode,setMode]=useState('')
  const [selected,setSelected]=useState(null)
  const [badge,setBadge]=useState(initial)
  const token=useRef(0)
  const selectedGroup=groups?.find(group=>group.id===selected)
  const chosen=badges.find(b=>b.id===badge)
  async function reload(){
    const request=++token.current
    try{
      const rows=await listGroups()
      if(request!==token.current)return
      setError(false)
      setGroups(rows)
      return rows
    }catch{if(request===token.current)setError(true)}
  }
  useEffect(()=>{if(owner)reload();return ()=>{token.current++}},[owner])
  useEffect(()=>{window.scrollTo(0,0)},[selected])
  async function created(id){
    const rows=await reload()
    if(!rows?.some(g=>g.id===id)){
      setMode('')
      setError(true)
      return
    }
    setSelected(id)
    setMode('')
  }
  function reset(){
    setSelected(null)
    setBadge(null)
    clearShare()
  }
  return <main className="view padded groups">
    {selectedGroup?<Feed group={selectedGroup} owner={owner} progress={progress} back={reset}
      initial={badge} refreshMembers={reload}/>:<>
      <header className="flex justify-between items-center"><Logo/><small className="private"><LockKeyhole size={13}/>Invite only</small></header>
      <h1 className="display group-name">Groups<span className="text-lime">.</span></h1>
      {chosen?<button className="award" onClick={reset}>
        <Medal id={chosen.id}/><span><small>Choose a group to share</small>{chosen.name}</span><small>Cancel</small>
      </button>:<p>Work toward a weekly goal together and share wins with your friends.</p>}
      {(!groups?.length&&!error)&&<div className="group-art" aria-hidden="true"><span><UsersRound size={32}/></span></div>}
      {!owner?<div className="guest-invite">
        <h2>Bring your friends along.</h2>
        <p>Sign in to create a private group or join one with a friend’s code. Share an earned badge, a photo or a win in your own words.</p>
        <Button onClick={()=>account('signup')}>Create an account</Button>
        <button className="minor w-full" onClick={()=>account('signin')}>Sign in</button>
        {chosen&&<p className="text-sm">To share guest badges, move your workouts into your account from History.</p>}
      </div>:<>
        <div className="group-options">
          <button onClick={()=>setMode('create')}><Plus size={18}/>Create a group</button>
          <button onClick={()=>setMode('join')}><KeyRound size={17}/>Join a group</button>
        </div>
        {error?<button className="minor" onClick={reload}>Couldn’t load groups · Retry</button>:
          !groups?<p role="status">Loading groups…</p>:groups.length===0?<div className="first-win">
            <h2>Your own little circle</h2>
            <p>Start a group for friends, or ask them for an invite code. Only members can see what you post.</p>
          </div>:<>
            <h2 className="mt-6">Your groups</h2>
            {groups.map(g=><button key={g.id} className="group-link" onClick={()=>setSelected(g.id)}>
              <i><UsersRound size={21}/></i>
              <span>{g.name}<small>{g.group_members.length} {g.group_members.length===1?'member':'members'}</small></span>
              <ChevronRight size={18}/>
            </button>)}
          </>}
        {mode&&<Entry mode={mode} close={()=>setMode('')} created={created}/>}
      </>}
    </>}
    <footer className="mt-auto pt-5">{children}</footer>
  </main>
}
