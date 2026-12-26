import {useEffect,useRef,useState} from 'react'
import {Check,ChevronRight,Flag,Minus,Plus,RefreshCw,Trophy,UsersRound} from 'lucide-react'
import {Button,Sheet} from '../../components/index.jsx'
import {groupGoal} from './api'
import './weekly-goal.css'

// Monday comes from the server. Render its date without shifting it to the viewer's time zone.
const dateFormat=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',timeZone:'UTC'})
function weekLabel(monday){
  const start=new Date(monday+'T00:00:00Z')
  return dateFormat.format(start)+' – '+dateFormat.format(new Date(+start+6*86400000))
}

function TargetEditor({goal,busy,save}){
  const current=goal.editWeek===goal.monday
  const original=current?goal.target:goal.nextTarget
  const [value,setValue]=useState(String(original))
  const n=Number(value)
  const valid=Number.isInteger(n)&&n>=1&&n<=999
  return <form className="target-editor" onSubmit={e=>{
    e.preventDefault()
    if(valid&&n!==original)save({new_target:n,target_week:goal.editWeek})
  }}>
    <label htmlFor="weekly-target">{current?'This week’s target':'Next week’s target'} · {weekLabel(goal.editWeek)}</label>
    <div>
      <button type="button" aria-label="Decrease target" disabled={busy||n<=1} onClick={()=>setValue(String(n-1))}><Minus size={18}/></button>
      <input id="weekly-target" inputMode="numeric" maxLength={3} value={value} aria-invalid={!valid}
        onChange={e=>setValue(e.target.value.replace(/[^0-9]/g,''))} disabled={busy}/>
      <button type="button" aria-label="Increase target" disabled={busy||n>=999} onClick={()=>setValue(String(n+1))}><Plus size={18}/></button>
    </div>
    <p>{!valid?'Choose a whole number from 1 to 999.':current?
      'We suggest 3 per member. The first workout locks this week’s goal. Your target repeats weekly.':
      'This week’s goal is locked. Changes start Monday and repeat weekly.'}</p>
    <Button icon={Check} busy={busy} disabled={busy||!valid||n===original} type="submit">Save target</Button>
  </form>
}

function GoalDetails({goal,busy,save,error,close}){
  return <Sheet title="Group weekly goal" onClose={()=>{if(!busy)close()}}>
    <div className="goal-details">
      <p>Finish every set to add one workout when it syncs. Five minutes counts as much as twenty. Repeats count once.</p>
      <p>Earn a team trophy by Sunday night, India time. Missed days never take workouts away.</p>
      {goal.wins>0&&<div className="goal-award"><Trophy size={23}/>
        <span>{goal.wins} {goal.wins===1?'week':'weeks'} won<small>Latest · {weekLabel(goal.lastWin)}</small></span>
      </div>}
      <section className="goal-participation">
        <button type="button" role="switch" aria-checked={goal.joined} disabled={busy}
          onClick={()=>save({participate:!goal.joined})}>
          Count my workouts <span aria-hidden="true"><i/></span>
        </button>
        <p>Only new workouts count. Your log stays private. Pausing keeps past contributions.</p>
      </section>
      {error&&<p className="error" role="alert">{error}</p>}
      {goal.canEdit?<TargetEditor key={goal.editWeek+'-'+goal.nextTarget} goal={goal} busy={busy} save={save}/>:
        <p>Only the group creator can set the target. Next week’s goal is {goal.nextTarget}.</p>}
    </div>
  </Sheet>
}

export function WeeklyGoal({groupId,refreshKey}){
  const [goal,setGoal]=useState(null)
  const [open,setOpen]=useState(false)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const revision=useRef(0)
  const saving=useRef(false)
  async function load(changes){
    if(saving.current)return
    const ticket=++revision.current
    if(changes){saving.current=true;setBusy(true);setError('')}
    try{
      const updated=await groupGoal(groupId,changes)
      if(ticket!==revision.current)return
      setGoal(updated)
      setError('')
      if(changes?.new_target)setOpen(false)
    }catch(e){
      if(ticket!==revision.current)return
      if(e.message==='Goal week changed'){
        setOpen(false)
        setError('The goal changed. Refresh to check the new target week.')
      }else setError(changes?'Couldn’t save that change. Please try again.':'Couldn’t refresh the weekly goal.')
    }finally{
      if(changes){saving.current=false;setBusy(false)}
    }
  }
  useEffect(()=>{load()},[groupId,refreshKey])
  if(!goal&&!error)return <p role="status" className="goal-loading">Loading weekly goal…</p>
  const reached=goal&&goal.total>=goal.target
  const Icon=reached?Trophy:Flag
  return <>
    {goal&&<section className={'weekly-goal'+(reached?' reached':'')} aria-label="Group weekly goal">
      <button className="goal-heading" onClick={()=>setOpen(true)} aria-label={goal.canEdit?'Weekly goal details · Edit goal':'Weekly goal details'}>
        <i><Icon size={20}/></i>
        <span>Weekly goal<small>{weekLabel(goal.monday)} · IST</small></span>
        {goal.canEdit&&<b>Edit goal</b>}
        <ChevronRight size={19}/>
      </button>
      <div className="goal-count" aria-live="polite" aria-atomic="true">
        <strong>{goal.total} <span>of {goal.target}</span></strong> {goal.target===1&&goal.total<=1?'workout':'workouts'}
        {reached&&<b><Trophy size={14}/>Goal reached!</b>}
      </div>
      <progress aria-label="Group workouts completed" max={goal.target} value={Math.min(goal.total,goal.target)}/>
      {goal.joined?<div className="goal-caption">
        <span><UsersRound size={15}/>{goal.mine?'You added '+goal.mine:'Your workouts count'}</span>
        <small>{reached?goal.wins+(goal.wins===1?' week won':' weeks won'):(goal.target-goal.total)+' to go together'}</small>
      </div>:<div className="goal-opt-in">
        <p>Add new workouts to the total. Your log stays private.</p>
        <button disabled={busy} onClick={()=>load({participate:true})}>Count my workouts</button>
      </div>}
      {goal.nextTarget!==goal.target&&<small className="goal-next">Next week · {goal.nextTarget} {goal.nextTarget===1?'workout':'workouts'}</small>}
    </section>}
    {error&&!open&&<div className="goal-error" role="alert">{error}
      <button className="minor" onClick={()=>load()}><RefreshCw size={15}/>Retry goal</button>
    </div>}
    {open&&goal&&<GoalDetails goal={goal} error={error} busy={busy} save={load} close={()=>setOpen(false)}/>}
  </>
}
