import { useEffect, useState } from 'react'
import { CalendarDays, SlidersHorizontal, Check, ChevronRight, Clock3, Sparkles, UserRound, ArrowUpRight, History, CircleCheck } from 'lucide-react'
import { weekDates, moves, format, why, equipment, localDate, weekTotal, minutesOn } from '../shared/week'
import { Sheet, Questions, Button, Back } from './components'
import { Workout, Result, LogList } from './Workout'
import { makeWorkout, matches, stats } from '../shared/training'
import { useWorkoutLog } from './useWorkoutLog'

export function Editor({value,start,onBuild,onClose,error,busy}){
  const [p,set]=useState(value)
  return <Sheet title="Adjust your plan" onClose={onClose}>
    <fieldset disabled={busy} className="compact">
      <Questions step={1} value={p} onChange={set} start={start} compact/>
      <h2>Goal</h2>
      <Questions step={0} value={p} onChange={set} compact/>
      <h2>Equipment</h2>
      <Questions step={2} value={p} onChange={set} compact/>
    </fieldset>
    {error && <p className="error mt-3" role="alert">{error}</p>}
    <div className="sticky-action">
      <Button onClick={()=>onBuild(p)} busy={busy} disabled={busy || !p.days.length}>{busy?'Updating…':'Preview changes'}</Button>
    </div>
  </Sheet>
}

function Detail({session,minutes,onClose}) {
  const {warm,cool,rounds}=format[minutes]
  const kit=session.moves.map(id=>moves[id][2]).filter(Boolean)
  return <Sheet title={session.title} onClose={onClose}>
    <div className="flex items-center gap-2 text-lime font-bold text-sm mb-6"><Clock3 size={17}/>{minutes} min · {kit.map(k=>equipment[k]).join(', ')||'No equipment'}</div>
    <div className="routine">
      <h3>Warm up · {warm} min</h3>
      <p>Walk slowly in place and gently roll your shoulders.</p>
      <h3 className="mt-5">Main set · {rounds} {rounds===1?'round':'rounds'}</h3>
      <p>Move for 40 seconds, then rest for 20 seconds. Take longer breaks if you need them.</p>
      <ol className="my-4">
        {session.moves.map((id,index)=><li key={id} className="flex gap-3 py-3 border-t border-white/10">
          <span className="font-bold text-lime text-sm">0{index+1}</span>
          <div><h4 className="font-bold">{moves[id][0]}</h4><p>{moves[id][1]}</p></div>
        </li>)}
      </ol>
      <h3>Cool down · {cool} min</h3>
      <p>Slow your steps and let your breathing settle.</p>
      <p className="mt-4 mb-5">Keep it comfortable. Stop if anything hurts or you feel unwell.</p>
      <Button onClick={onClose} icon={null}>Back to my week</Button>
    </div>
  </Sheet>
}

export function Plan({plan,accepted,revised,account,onBack,onSave,onAdjust,onRevert,onAccount,busy,error,persistent}){
  const [detail,setDetail]=useState(null)
  const [page,setPage]=useState(null)
  const log=useWorkoutLog(account)
  const {preferences:p,start,sessions}=plan
  const days=weekDates(start)
  const date=d=>d.toLocaleDateString('en-GB',{month:'short',day:'numeric'})
  const n=sessions.length
  const today=localDate()
  const open=session=>setPage({session})
  const close=()=>setPage(null)
  const history=()=>setPage({history:true})
  const savedResults=new Map()
  if(accepted)for(const session of sessions){
    const workout=makeWorkout(plan,session)
    const records=log.results.filter(r=>matches(r,workout))
    if(records.length)savedResults.set(session,records.find(r=>stats(r).full)||records[0])
  }
  const completed=[...savedResults.values()].filter(r=>stats(r).full).length
  const next=sessions.find(s=>{
    const day=localDate(days[s.day])
    return day===today || (day>today && !(savedResults.has(s) && stats(savedResults.get(s)).full))
  })
  const isToday=next && localDate(days[next.day])===today
  const doneToday=isToday && savedResults.has(next) && stats(savedResults.get(next)).full
  const result=page?.id && log.results.find(r=>r.id===page.id)
  useEffect(()=>{
    window.scrollTo(0,0)
    if(page)document.querySelector('.frame')?.focus({preventScroll:true})
  },[page])
  if(result)return <Result record={result} log={log} close={close} back={page.history?history:null}
    again={page.session?()=>open(page.session):null}/>
  if(page?.history)return <LogList log={log} back={close} open={id=>setPage({history:true,id})}/>
  if(page?.session)return <Workout workout={makeWorkout(plan,page.session)} log={log} back={close}
    showResult={id=>setPage({session:page.session,id})}/>
  return <main className="view padded plan">
    <header className="flex items-center justify-between">
      {accepted ? <button onClick={onAccount} className="flex gap-2 items-center text-sm font-bold min-h-11"><UserRound size={17}/>{account?'Account':'Guest'}</button> : <Back onClick={onBack}/>}
      {accepted && <button className="log-link" onClick={history}><History size={17}/>History{!!log.guests.length && <i/>}</button>}
      <button className="text-button text-lime" onClick={onAdjust}><SlidersHorizontal size={17}/>Adjust plan</button>
    </header>
    <div className="plan-title">
      <h1 className="display">{revised?'Revised week':accepted?'My week':'Your first week'}<span className="text-lime">.</span></h1>
      <p className="flex gap-2 items-center"><CalendarDays size={16}/>{date(days[0])} – {date(days[6])} · {n} {n===1?'session':'sessions'} · {weekTotal(p)} min</p>
      {accepted && !!savedResults.size && <div className="week-progress">
        <progress aria-label="Completed workouts" value={completed} max={n}/>{completed} of {n} complete
      </div>}
      {accepted && log.loadFailed && <button className="minor" onClick={log.retry}>Couldn’t load results · Retry</button>}
      {accepted && !!log.guests.length && <button className="minor text-lime" onClick={history}>Review guest workouts<ChevronRight size={16}/></button>}
      {accepted && Object.values(log.status).includes('pending') && <button className="minor text-lime" onClick={log.retry}>Workout sync pending · Retry</button>}
    </div>
    {!accepted && <section className="why">
      <h2 className="flex items-center gap-2">{plan.engine==='minilm' && <Sparkles size={17}/>}Why this fits</h2>
      <p>{why(plan)}</p>
      {plan.engine!=='minilm' && <p className="mt-1">AI is offline. We used a starter routine for your choices.</p>}
    </section>}
    {accepted && next && <div className="next-up">
      <small>{doneToday?'Today · Completed':isToday?'Today · '+minutesOn(p,next.day)+' min':'Next · '+days[next.day].toLocaleDateString('en-GB',{weekday:'long'})+' · '+minutesOn(p,next.day)+' min'}</small>
      <h2>{next.title}</h2>
      <Button icon={ChevronRight} onClick={()=>doneToday?setPage({session:next,id:savedResults.get(next).id}):open(next)}>
        {doneToday?'View today’s result':isToday?'View today’s workout':'Preview next workout'}
      </Button>
    </div>}
    {accepted && !next && <div className="my-5"><Button onClick={onBack}>Plan another week</Button></div>}
    <ol className="schedule" aria-label="Your seven days">
      {days.map((d,i)=>{
        const s=sessions.find(item=>item.day===i)
        const minutes=minutesOn(p,i)
        const day=d.toLocaleDateString('en-GB',{weekday:'short'})
        const record=savedResults.get(s)
        const done=record && stats(record).full
        const label=<span className="day-name">{day} {d.getDate()}</span>
        return <li key={i}>{s ?
          <button className="workout-row" onClick={()=>record?setPage({id:record.id,session:s}):accepted?open(s):setDetail(s)}
            aria-label={day+' '+d.getDate()+', '+s.title+', '+(record?(done?'complete':'partial')+', view result':minutes+' min, view exercises')}>
            {label}<strong>{s.title}</strong><small>{record?(done?'Done':'Partial'):minutes+' min'}</small>{done?<CircleCheck size={17}/>:<ChevronRight size={17}/>}
          </button> :
          <div className="rest-row">{label}Rest day</div>}</li>
      })}
    </ol>
    <footer className="mt-auto">
      {error && <p className="error" role="alert">{error}</p>}
      {accepted ? <>
        <p className="saved-note"><Check size={17}/>{account?'Saved to your account':persistent?'Saved in this browser':'Saved for this visit only'}</p>
        {!account && <button className="minor w-full text-lime" onClick={onAccount}>Create an account to sync<ArrowUpRight size={17}/></button>}
      </> : <>
        <Button busy={busy} onClick={onSave} icon={Check}>{busy?'Saving…':revised?'Use revised plan':'Use this plan'}</Button>
        {revised?<button className="minor w-full" disabled={busy} onClick={onRevert}>Keep original</button>:
          <p className="text-sm text-center mt-3">{account?'Saves to your account.':'Saves in this browser. No sign-up needed.'}</p>}
      </>}
    </footer>
    {detail && <Detail session={detail} minutes={minutesOn(p,detail.day)} onClose={()=>setDetail(null)}/>}
  </main>
}
