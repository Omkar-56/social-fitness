import {useEffect,useState} from 'react'
import {ArrowRight, CalendarDays, Check, ChevronRight, Clock3, Dumbbell, History, House, Play, UserRound, UsersRound, Sparkles} from 'lucide-react'
import {equipment, localDate, moves, weekDates} from '../../../../shared/week'
import {Logo, Button} from '../../components/index.jsx'
import {StreakButton} from '../progress/Badges'
import './home.css'

export function useToday(){
  const [date,setDate]=useState(()=>localDate())
  useEffect(()=>{
    function check(){setDate(localDate())}
    const id=setInterval(check,30000)
    window.addEventListener('focus',check)
    document.addEventListener('visibilitychange',check)
    return ()=>{
      clearInterval(id)
      window.removeEventListener('focus',check)
      document.removeEventListener('visibilitychange',check)
    }
  },[])
  return date
}

export function Navigation({tab,go}){
  return <nav className="app-nav" aria-label="Main">
    {[[House,'Home','home'],[CalendarDays,'My week','week'],[Sparkles,'Coach','coach'],[History,'History','history'],[UsersRound,'Groups','groups']].map(([Icon,label,key])=>
      <button key={key} aria-current={tab===key?'page':undefined} onClick={()=>go(key)}><Icon size={17}/>{label}</button>)}
  </nav>
}

function shortDate(date){
  return date.toLocaleDateString('en-GB',{weekday:'long',month:'short',day:'numeric'})
}

export function Home({today,schedule,open,viewResult,go,account,onAccount,progress,badges,reminders,log,error}){
  const {week,current,next,completed,slots}=schedule
  const dates=weekDates(week.start)
  const rest=!current
  const resume=!!current?.draft
  const done=current?.done && !resume
  const active=current||next
  const workout=active.workout
  const nextDate=next && shortDate(new Date(next.workout.scheduled+'T12:00:00'))
  const gentle=workout.gentle && !done && !rest
  const title=rest?'Rest day':done?'Workout done':workout.session.title
  const gear=[...new Set(workout.session.moves.map(id=>equipment[moves[id][2]]).filter(Boolean))]
  const action=resume?'Resume workout':done?'View today’s result':rest?'Preview next workout':'Start today’s workout'
  const mode=rest?'rest':done?'done':gentle?'return':'train'
  return <main className="view padded dashboard">
    <header>
      <Logo/>
      <div className="flex gap-2">
        <StreakButton progress={progress} open={badges}/>
        {reminders}
        <button className="round" aria-label={account?'Account':'Guest'} onClick={onAccount}><UserRound size={20}/></button>
      </div>
    </header>
    <div className={'day-photo '+mode} aria-hidden="true"/>
    <section className="today-copy">
      <div className="day-stamp">{shortDate(new Date(today+'T12:00:00'))}</div>
      <h1 className="display">{title}<span className="text-lime">.</span></h1>
      {rest || done ? <p className="next-note">{next ?
        <>Up next on <strong>{nextDate}</strong><br/>{next.workout.session.title} · {next.workout.minutes} min</> :
        'Your week is complete.'}</p> :
        <>
          <p className="today-meta"><Clock3 size={16}/>{workout.minutes} min <i/><Dumbbell size={17}/>{gear.join(', ')||'No equipment'}</p>
          {gentle && <p className="return-note">Welcome back. Start with one easy round.</p>}
          {resume && <p className="return-note">Pick up at {workout.blocks[current.draft.index].name.toLowerCase()}.</p>}
        </>}
    </section>
    <div className="home-actions">
      <Button onClick={()=>done?viewResult(current):open(active,!rest)} icon={done||rest?ArrowRight:Play}>{action}</Button>
      {!rest&&!done && <button className="minor w-full" onClick={()=>open(current,false)}>View exercises <ChevronRight size={16}/></button>}
    </div>
    <section className="week-strip">
      <div><h2>{completed} of {slots.length} {slots.length===1?'workout':'workouts'} done</h2>
        <button aria-label="Open weekly plan" onClick={()=>go('week')}>This week <ChevronRight size={15}/></button>
      </div>
      <ol>{dates.map((d,i)=>{
        const slot=slots.find(s=>s.workout.session.day===i)
        const label=d.toLocaleDateString('en-GB',{weekday:'short'})
        return <li key={i} aria-current={today===localDate(d)?'date':undefined}
            className={slot?.done?'complete':slot?'scheduled':''} aria-label={label+' '+d.getDate()+' '+(slot?.done?'completed':slot?'workout':'rest')}>
          {label.slice(0,2)}<b>{slot?.done?<Check size={17} strokeWidth={3}/>:d.getDate()}</b>
        </li>
      })}</ol>
    </section>
    {error && <p role="alert" className="error">{error}</p>}
    {log.loadFailed && <button className="minor" onClick={log.retry}>Couldn’t load results · Retry</button>}
    {!!log.guests.length && <button className="minor text-lime" onClick={()=>go('history')}>Review guest workouts</button>}
    {Object.values(log.status).includes('pending') && <button className="minor" onClick={log.retry}>Workout sync pending · Retry</button>}
    <Navigation tab="home" go={go}/>
  </main>
}
