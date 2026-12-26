import { useEffect, useMemo, useState } from 'react'
import { CalendarDays, SlidersHorizontal, Check, ChevronRight, Clock3, Sparkles, UserRound, ArrowUpRight, CircleCheck } from 'lucide-react'
import { weekDates, moves, format, why, equipment, weekTotal, minutesOn } from '../../../../shared/week'
import {Questions} from './Onboarding'
import { Sheet, Button, Back } from '../../components/index.jsx'
import { Workout, Result, LogList } from '../workout/Workout.jsx'
import {Demo} from '../workout/Guide.jsx'
import { startRun } from '../../../../shared/training'
import { scheduleFor, runKey } from '../../../../shared/schedule'
import {readStored} from '../../lib/storage'
import { useWorkoutLog } from '../workout/useWorkoutLog.js'
import { Home, Navigation, useToday } from '../home/Home.jsx'
import { Reminders } from '../home/Reminders.jsx'

import {progressFor} from '../../../../shared/progress'
import {Badges} from '../progress/Badges'
import {Groups} from '../groups/Groups'
import {Coach} from '../coach/Coach'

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
          <div><h4 className="font-bold">{moves[id][0]}</h4><p>{moves[id][1]}</p><Demo id={id}/></div>
        </li>)}
      </ol>
      <h3>Cool down · {cool} min</h3>
      <p>Slow your steps and let your breathing settle.</p>
      <p className="mt-4 mb-5">Keep it comfortable. Stop if anything hurts or you feel unwell.</p>
      <Button onClick={onClose} icon={null}>Back to my week</Button>
    </div>
  </Sheet>
}

export function Plan({plan,accepted,revised,account,onBack,onSave,onAdjust,onRevert,onAccount,openGroupAccount,initialTab,busy,error,persistent}){
  const [detail,setDetail]=useState(null)
  const [page,setPage]=useState(null)
  const [tab,setTab]=useState(initialTab||'home')
  const [share,setShare]=useState(null)
  const [chat,setChat]=useState([])
  const [sharing,setSharing]=useState({include:true,includeLog:false})
  const [showBadges,setShowBadges]=useState(false)
  const log=useWorkoutLog(account)
  const today=useToday()
  const progress=useMemo(()=>progressFor(log.results,today),[log.results,today])
  const schedule=scheduleFor(plan,log.results,today,w=>readStored(runKey(w,log.owner)))
  const {preferences:p,start,sessions}=accepted?schedule.week:plan
  const {slots,completed}=schedule
  const total=accepted?slots.reduce((sum,s)=>sum+s.workout.minutes,0):weekTotal(p)
  const days=weekDates(start)
  const date=d=>d.toLocaleDateString('en-GB',{month:'short',day:'numeric'})
  const n=sessions.length
  const open=({workout,draft},auto=false)=>setPage({workout,run:auto?(draft||startRun(workout)):null})
  const viewResult=({workout,record})=>setPage({workout,id:record.id})
  const close=()=>setPage(null)
  const go=tab=>{close();setShare(null);setTab(tab);setShowBadges(false)}
  const result=page?.id && log.results.find(r=>r.id===page.id)
  useEffect(()=>{
    window.scrollTo(0,0)
    document.querySelector('.frame')?.focus({preventScroll:true})
  },[page,tab,showBadges])
  if(showBadges)return <Badges progress={progress} back={()=>setShowBadges(false)}
    share={id=>{go('groups');setShare(id)}}/>
  if(accepted && tab==='coach')return <Coach messages={chat} setMessages={setChat} preferences={p}
    schedule={schedule} results={log.results} today={today} sharing={sharing} setSharing={setSharing}>
    <Navigation tab={tab} go={go}/>
  </Coach>
  if(accepted && tab==='groups')return <Groups owner={log.owner} account={openGroupAccount}
    progress={progress} initial={share} clearShare={()=>setShare(null)}>
    <Navigation tab={tab} go={go}/>
  </Groups>
  if(result)return <Result progress={progress} badges={()=>setShowBadges(true)} record={result} log={log} close={()=>go('week')} back={tab==='history'?close:null}
    openGroups={()=>go('groups')} again={page.workout?()=>open(page):null}/>
  if(page?.workout)return <Workout workout={page.workout} initialRun={page.run} log={log} back={close}
    showResult={id=>setPage({workout:page.workout,id})}/>
  if(accepted && tab==='history')return <LogList progress={progress} badges={()=>setShowBadges(true)} log={log} back={()=>go('week')} open={id=>setPage({id})}>
    <Navigation tab={tab} go={go}/>
  </LogList>
  if(accepted && tab==='home')return <Home progress={progress} badges={()=>setShowBadges(true)} reminders={<Reminders week={schedule.week} owner={log.owner}/>} today={today} schedule={schedule} open={open}
    viewResult={viewResult} go={go} account={account} onAccount={onAccount} log={log} error={error}/>
  return <main className="view padded plan">
    <header className="flex items-center justify-between">
      {accepted ? <button onClick={onAccount} className="flex gap-2 items-center text-sm font-bold min-h-11"><UserRound size={17}/>{account?'Account':'Guest'}</button> : <Back onClick={onBack}/>}
      <button className="text-button text-lime" onClick={onAdjust}><SlidersHorizontal size={17}/>Adjust plan</button>
    </header>
    <div className="plan-title">
      <h1 className="display">{revised?'Revised week':accepted?'My week':'Your first week'}<span className="text-lime">.</span></h1>
      <p className="flex gap-2 items-center"><CalendarDays size={16}/>{date(days[0])} – {date(days[6])} · {n} {n===1?'session':'sessions'} · {total} min</p>
      {accepted && slots.some(s=>s.record) && <div className="week-progress">
        <progress aria-label="Completed workouts" value={completed} max={n}/>{completed} of {n} complete
      </div>}
      {accepted && log.loadFailed && <button className="minor" onClick={log.retry}>Couldn’t load results · Retry</button>}
      {accepted && !!log.guests.length && <button className="minor text-lime" onClick={()=>go('history')}>Review guest workouts<ChevronRight size={16}/></button>}
      {accepted && Object.values(log.status).includes('pending') && <button className="minor text-lime" onClick={log.retry}>Workout sync pending · Retry</button>}
    </div>
    {!accepted && <section className="why">
      <h2 className="flex items-center gap-2">{plan.engine==='gemini' && <Sparkles size={17}/>}Why this fits{plan.engine==='gemini'?' · Gemini':''}</h2>
      <p>{why(plan)} Your schedule repeats weekly. Adjust it anytime.</p>
      {plan.engine==='preset' && <p className="mt-1">{plan.fallback==='missing_key'?'Gemini isn’t connected yet.':'Gemini is unavailable.'} We used a starter routine for your choices.</p>}
    </section>}
    <ol className="schedule" aria-label="Your seven days">
      {days.map((d,i)=>{
        const slot=accepted && slots.find(item=>item.workout.session.day===i)
        const s=slot?slot.workout.session:sessions.find(item=>item.day===i)
        const minutes=slot?slot.workout.minutes:minutesOn(p,i)
        const day=d.toLocaleDateString('en-GB',{weekday:'short'})
        const {record,done}=slot||{}
        const label=<span className="day-name">{day} {d.getDate()}</span>
        return <li key={i}>{s ?
          <button className="workout-row" onClick={()=>record&&!slot.draft?viewResult(slot):accepted?open(slot):setDetail(s)}
            aria-label={day+' '+d.getDate()+', '+s.title+', '+(slot?.draft?'resume':record?(done?'complete':'partial')+', view result':minutes+' min, view exercises')}>
            {label}<strong>{s.title}</strong><small>{slot?.draft?'Resume':record?(done?'Done':'Partial'):minutes+' min'}</small>{done?<CircleCheck size={17}/>:<ChevronRight size={17}/>}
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
    {accepted && <Navigation tab={tab} go={go}/>}
    {detail && <Detail session={detail} minutes={minutesOn(p,detail.day)} onClose={()=>setDetail(null)}/>}
  </main>
}
