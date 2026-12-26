import {useState} from 'react'
import {ArrowUpRight, Camera, ChevronRight, X} from 'lucide-react'
import {Sheet,Button} from '../../components/index.jsx'
import {badges} from '../../../../shared/progress'
import {Medal} from '../progress/Badges'
import {publish} from './api'
import {photoPreview} from '../../lib/photoPreview'

export function Win({text,photo,badge}){
  const item=badge && badges.find(b=>b.id===badge)
  return <>
    {item&&<div className="posted-medal">
      <Medal id={item.id}/><div><small>{item.label}</small><strong>{item.name}</strong></div>
    </div>}
    {text&&<p className="caption">{text}</p>}
    {photo&&<img className="win-photo" src={photo} loading="lazy" alt="Shared progress"/>}
  </>
}

export function Composer({group,initial,progress,onClose,onPosted}){
  const [badge,setBadge]=useState(initial)
  const [text,setText]=useState('')
  const [photo,setPhoto]=useState('')
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  const [preview,setPreview]=useState(false)
  const available=badges.filter(b=>progress.earned[b.id])
  async function choose(e){
    const file=e.target.files[0]
    e.target.value=''
    if(!file)return
    setError('')
    setBusy(true)
    try{setPhoto(await photoPreview(file))}catch(e){setError(e.message)}
    finally{setBusy(false)}
  }
  async function share(){
    setBusy(true)
    setError('')
    try{onPosted(await publish(group.id,{text,photo,badge}))}
    catch{setError(badge?'Couldn’t share. Check that the workout is synced and you’re still a member.':'Couldn’t share. Check your connection and membership, then try again.')}
    finally{setBusy(false)}
  }
  return <Sheet title={preview?'Preview your win':'Share a win'} onClose={()=>{if(!busy)onClose()}}>
    <div className="compose">
      <div className="audience">Only members of <strong>{group.name}</strong> can see this.</div>
      {preview?<div className="review"><Win text={text.trim()} badge={badge} photo={photo}/></div>:<>
        <label>What are you proud of?
          <textarea value={text} rows={3} maxLength={600} placeholder="I jogged 5 km today!" onChange={e=>setText(e.target.value)}/>
        </label>
        {photo?<div className="relative">
          <img className="win-photo" src={photo} alt="Your selected photo"/>
          <button className="round photo-clear" aria-label="Remove photo" onClick={()=>setPhoto('')}><X size={16}/></button>
        </div>:<label className="add-photo">
          <Camera size={18}/>{busy?'Preparing photo…':'Add a photo'}
          <input type="file" disabled={busy} accept="image/png,image/jpeg,image/webp" onChange={choose}/>
        </label>}
        {!!available.length&&<fieldset><legend>Include an earned badge</legend>
          <div className="choose-badge">{available.map(b=>
            <button key={b.id} aria-pressed={badge===b.id} onClick={()=>setBadge(badge===b.id?null:b.id)}>
              <Medal id={b.id}/>{b.label}
            </button>)}</div>
        </fieldset>}
      </>}
      {error&&<p className="error" role="alert">{error}</p>}
      {preview?<div>
        <Button busy={busy} icon={ArrowUpRight} onClick={share}>Share with group</Button>
        <button className="minor w-full" disabled={busy} onClick={()=>{setError('');setPreview(false)}}>Edit win</button>
      </div>:<Button disabled={busy||(!text.trim()&&!badge&&!photo)} onClick={()=>{setError('');setPreview(true)}} icon={ChevronRight}>Preview win</Button>}
    </div>
  </Sheet>
}
