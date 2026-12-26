import {useEffect, useRef, useState} from 'react'
import {
  ArrowLeft, Check, ChevronDown, ChevronRight, CircleCheck, Clock3, Dumbbell, History,
  Pause, Play, Repeat2, SkipForward, Volume2, VolumeX, Wind, X, Zap
} from 'lucide-react'
import {format, equipment, moves, localDate} from '../../../../shared/week'
import {clock, advance, skip, startRun, validRun, summarize, stats} from '../../../../shared/training'
import {Button, Sheet} from '../../components/index.jsx'
import {readStored, writeStored} from '../../lib/storage'
import {runKey} from '../../../../shared/schedule'
import {Guide} from './Guide.jsx'
import {Award,StreakButton} from '../progress/Badges'
import './workout.css'

const prettyDate=day=>new Date(day+'T12:00:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})
const timeOfDay=result=>new Date(result.finished_at).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})

function Heading({children,back,label='Back to my week',right}){
  return <header className="workout-head">
    <button className="round" onClick={back} aria-label={label}><ArrowLeft size={20}/></button>
    <strong>{children}</strong>{right||<span/>}
  </header>
}

function ExerciseLine({id,name,description,icon:Icon,index,time}) {
  return <details className="movement">
    <summary>
      {Icon?<Icon size={19}/>:<b>{String(index+1).padStart(2,'0')}</b>}
      <strong>{name}</strong><small>{time}</small><ChevronDown size={16}/>
    </summary>
    <Guide id={id} cue={description}/>
  </details>
}

function Overview({workout,log,back,begin,empty}){
  const {minutes,session,rounds,scheduled,blocks}=workout
  const {warm,cool}=format[minutes]
  const kit=session.moves.map(id=>equipment[moves[id][2]]).filter(Boolean)
  const today=scheduled===localDate()
  const draft=readStored(runKey(workout,log.owner))
  const resume=validRun(workout,draft) && !log.results.some(r=>r.id===draft.id)
  return <main className="view padded training-overview">
    <Heading back={back} label="Back">{today?'Today’s workout':prettyDate(scheduled)}</Heading>
    <div className="workout-cover">
      <img alt="" src="/lace-up.png"/>
      <span><Clock3 size={15}/>{minutes} min</span>
    </div>
    <div className="session-title">
      <h1 className="display">{session.title}<span className="text-lime">.</span></h1>
      <p><Dumbbell size={17}/>{kit.join(', ')||'No equipment'}<i/><Repeat2 size={16}/>{rounds} {rounds===1?'round':'rounds'}</p>
    </div>
    <div className="movement-list">
      <ExerciseLine id="warm" name="Warm up" description={blocks[0].cue} icon={Zap} time={warm+' min'}/>
      <div className="main-set"><span>Main set</span><span>40s move · 20s rest</span></div>
      {session.moves.map((id,i)=><ExerciseLine key={id} id={id} name={moves[id][0]} description={moves[id][1]} index={i} time="40s"/>)}
      <ExerciseLine id="cool" name="Cool down" description={blocks.at(-1).cue} icon={Wind} time={cool+' min'}/>
    </div>
    <footer className="training-start">
      {empty?<p role="status">No active time to save. Try another round when you’re ready.</p>:
        resume ? <p>Paused during {blocks[draft.index].name.toLowerCase()}</p> : <p>Tap a move for steps and a demo.</p>}
      <Button icon={Play} onClick={()=>begin(resume?draft:startRun(workout))}>
        {resume?'Resume workout':today?'Start workout':'Do this workout now'}
      </Button>
    </footer>
  </main>
}

function Ring({seconds,fraction,paused}){
  return <div className="clock-ring">
    <svg viewBox="0 0 280 280" aria-hidden="true">
      <circle cx="140" cy="140" r="130" stroke="#363834" strokeWidth="10"/>
      <circle cx="140" cy="140" r="130" pathLength="1" stroke="currentColor" strokeWidth="10" strokeLinecap="round"
        strokeDasharray="1" strokeDashoffset={1-fraction} transform="rotate(-90 140 140)"/>
      {Array.from({length:60},(_,i)=><path key={i} transform={'rotate('+6*i+' 140 140)'} d={i%5?'M140 23v4':'M140 23v9'}
        stroke={i%5?'#444740':'#a5a99e'} strokeWidth="1.6"/>)}
    </svg>
    <div role="timer" aria-label="Time remaining">{clock(seconds)}</div>
    <small>{paused?'Paused':'Remaining'}</small>
  </div>
}

// Use the monotonic clock rather than counting interval callbacks. A checkpoint
// is saved once per second, on pause, and whenever a phase changes.
function Player({workout,initial,storageKey,finish,leave,onEmpty}){
  const {rounds,blocks,session}=workout
  const [run,setRun]=useState(initial)
  const live=useRef(initial)
  const last=useRef(null)
  const [paused,setPaused]=useState(false)
  const [exiting,setExiting]=useState(false)
  const [guide,setGuide]=useState(false)
  const [sound,setSound]=useState(false)
  const audio=useRef(null)
  const out=useRef(false)
  const block=blocks[run.index]
  const following=blocks[run.index+1]
  const remainder=block.duration-run.times[run.index]
  const remaining=blocks.slice(run.index+1).reduce((ms,b)=>ms+b.duration,remainder)
  const round=block.round||1
  const badge=block.phase==='warm'?'Warm-up':block.phase==='cool'?'Cool-down':
    'Round '+round+' of '+rounds

  function beep(){
    const ctx=audio.current
    if(!ctx || ctx.state!=='running')return
    const tone=ctx.createOscillator(),gain=ctx.createGain()
    const at=ctx.currentTime
    tone.frequency.value=740
    gain.gain.setValueAtTime(.075,at)
    gain.gain.exponentialRampToValueAtTime(.0001,at+.25)
    tone.connect(gain).connect(ctx.destination)
    tone.start(at);tone.stop(at+.26)
  }
  function toggleSound(){
    if(audio.current){audio.current.close();audio.current=null;setSound(false);return}
    if(!window.AudioContext)return
    audio.current=new AudioContext()
    audio.current.resume().then(beep)
    setSound(true)
  }
  function saveFinal(current){
    if(out.current)return
    out.current=true
    last.current=null
    const record=summarize(workout,current)
    if(record.active_seconds>0)finish(record)
    else onEmpty()
    writeStored(storageKey,null)
  }
  function update(current){
    const previous=live.current
    live.current=current
    if(current.index!==previous.index)beep()
    if(current.index>=blocks.length){saveFinal(current);return}
    setRun(current)
    if(current.index!==previous.index ||
       Math.floor(current.times[current.index]/1000)!==Math.floor(previous.times[previous.index]/1000)){
      writeStored(storageKey,current)
    }
  }
  function tick(){
    if(out.current || last.current===null)return
    const now=performance.now()
    const current=advance(workout,live.current,now-last.current)
    last.current=now
    update(current)
  }
  function pause(){
    tick()
    if(out.current)return
    last.current=null
    writeStored(storageKey,live.current)
    setPaused(true)
  }
  function resume(){
    setExiting(false)
    last.current=performance.now()
    setPaused(false)
  }
  function jump(){
    const index=live.current.index
    tick()
    if(!out.current && index===live.current.index)update(skip(workout,live.current))
  }
  useEffect(()=>{
    if(paused)return
    last.current=performance.now()
    const id=setInterval(tick,150)
    let locked,closed=false
    navigator.wakeLock?.request('screen').then(lock=>{if(closed)lock.release();else locked=lock}).catch(()=>{})
    function hide(){if(document.hidden)pause()}
    document.addEventListener('visibilitychange',hide)
    window.addEventListener('pagehide',pause)
    return ()=>{
      closed=true
      clearInterval(id)
      locked?.release()
      document.removeEventListener('visibilitychange',hide)
      window.removeEventListener('pagehide',pause)
    }
  },[paused])
  useEffect(()=>()=>{audio.current?.close()},[])

  const next=following?.phase==='rest'?blocks[run.index+2]:following
  const rest=block.phase==='rest'
  const canSave=summarize(workout,run).active_seconds>0
  return <main className={'view padded training-player'+(rest?' resting':'')}>
    <header className="workout-head">
      <button aria-label="End workout" className="round" onClick={()=>{pause();setExiting(true)}}><X size={20}/></button>
      <strong>{badge}</strong>
      {window.AudioContext?<button className="round" aria-label="Interval sound" aria-pressed={sound} onClick={toggleSound}>
        {sound?<Volume2 size={20}/>:<VolumeX size={20}/>}
      </button>:<span/>}
    </header>
    <div className="workout-progress">
      {blocks.map((b,i)=><i key={i} style={{flex:b.duration}}><span style={{width:(run.times[i]/b.duration)*100+'%'}}/></i>)}
    </div>
    <div className="phase" aria-live="polite" aria-atomic="true">
      <div className="eyebrow">{block.id?'Exercise '+block.number+' of '+session.moves.length:session.title}</div>
      <h1 className="display">{block.name}</h1>
    </div>
    <Ring seconds={Math.ceil(remainder/1000)} fraction={remainder/block.duration} paused={paused}/>
    <div className="guidance"><p>{block.cue}</p>
      {!rest && <button className="how-to" onClick={()=>{pause();setGuide(true)}}>How to do it <ChevronRight size={15}/></button>}
    </div>
    {guide && !rest && <Sheet title={block.name} onClose={()=>setGuide(false)}>
      <Guide id={block.id||block.phase} cue={block.cue}/>
      <Button onClick={()=>{setGuide(false);resume()}} icon={Play}>Resume workout</Button>
    </Sheet>}
    <div className="coming-up">
      <span>{following?.phase==='rest'?'After 20s rest':following?'Up next':'Finishing with'}</span>
      <strong>{next?next.name+' · '+durationShort(next.duration):'Your workout results'}</strong>
    </div>
    <div className="player-bottom">
      <Button onClick={paused?resume:pause} icon={paused?Play:Pause}>{paused?'Resume':'Pause'}</Button>
      <div className="player-meta">
        <small>{clock(Math.ceil(remaining/1000))} left in workout</small>
        {paused?<button onClick={()=>setExiting(true)}>Finish early</button>:
          <button onClick={jump}>{!following?'Finish now':rest?'Skip rest':'Skip'}<SkipForward size={16}/></button>}
      </div>
    </div>
    {exiting && <Sheet title="Finish early?" onClose={()=>setExiting(false)}>
      <p className="mb-5">{canSave?'Your time and completed sets can be saved. The timer is paused.':'The timer is paused. No exercise time has been recorded yet.'}</p>
      <Button icon={Play} onClick={resume}>Resume workout</Button>
      <button className="minor w-full" onClick={leave}>Save for later</button>
      {canSave && <button className="minor w-full mt-2" onClick={()=>saveFinal(live.current)}>Save and finish</button>}
      <button className="minor w-full discard" onClick={()=>{writeStored(storageKey,null);leave()}}>Discard workout</button>
    </Sheet>}
  </main>
}

function durationShort(ms) {return ms<60000?ms/1000+'s':ms/60000+' min'}

export function Workout({workout,log,back,showResult,initialRun}){
  const [run,setRun]=useState(initialRun||null)
  const [empty,setEmpty]=useState(false)
  useEffect(()=>{window.scrollTo(0,0)},[run])
  if(!run)return <Overview workout={workout} log={log} back={back} begin={setRun} empty={empty}/>
  return <Player workout={workout} initial={run} storageKey={runKey(workout,log.owner)}
    finish={record=>{log.save(record);showResult(record.id)}} leave={back}
    onEmpty={()=>{setEmpty(true);setRun(null)}}/>
}

function Status({record,log}){
  const state=log.status[record.id] || (log.owner?'synced':'local')
  const copy={
    failed:'Couldn’t save. Keep this screen open.',
    pending:'Saved on this device. Sync pending.',
    saving:'Saving to your account…',
    synced:'Saved to your account',
    local:'Saved in this browser'
  }
  return <div role="status" className="result-status">
    {['local','synced'].includes(state) && <CircleCheck size={17}/>}
    {copy[state]}
    {['failed','pending'].includes(state) && <button onClick={()=>log.save(record)}>Retry</button>}
  </div>
}

export function Result({record,log,close,back,again,progress,badges,openGroups}){
  const {rounds,total,completed,full}=stats(record)
  return <main className="view padded results">
    <Heading back={back||close} label={back?'Back to history':'Back'}>Workout result</Heading>
    <div className="victory">
      <div className="result-icon">{full?<Check size={34} strokeWidth={3}/>:<Zap size={30}/>}</div>
      <h1 className="display">{full?'Workout complete':'Progress made'}<span className="text-lime">.</span></h1>
      <p>{record.title} · {prettyDate(record.performed_on)}</p>
    </div>
    <div className="totals">
      <div><strong>{clock(record.elapsed_seconds)}</strong><small>Total time</small></div>
      <div><strong>{clock(record.active_seconds)}</strong><small>Active time</small></div>
      <div><strong>{completed}/{total}</strong><small>Sets done</small></div>
    </div>
    <p className="time-note">Active time includes warm-up and cool-down.</p>
    <div className="set-list">
      {record.exercises.map(({move,sets,seconds})=>
        <div key={move}>
          <span>{moves[move][0]}</span>
          <small>{sets}/{rounds} {rounds===1?'set':'sets'}</small>
          <b>{seconds?clock(seconds):'Skipped'}</b>
        </div>)}
    </div>
    {full&&<Award progress={progress} record={record} open={badges}/>}
    <div className="effort" role="group" aria-label="How did it feel?">
      <h2>How did it feel? <small>Optional</small></h2>
      <div>{[['easy','Too easy'],['right','Just right'],['hard','Too hard']].map(([key,label])=>
        <button key={key} aria-pressed={record.effort===key} onClick={()=>log.save({...record,effort:record.effort===key?null:key})}>{label}</button>)}</div>
    </div>
    <footer>
      <Status log={log} record={record}/>
      <Button onClick={close} icon={Check}>Back to my week</Button>
      {full&&log.owner&&<button className="minor w-full" onClick={openGroups}>View group goals</button>}
      {again && <button className="minor w-full" onClick={again}><Repeat2 size={16}/>Repeat workout</button>}
    </footer>
  </main>
}

export function LogList({log,back,open,children,progress,badges}){
  return <main className="view padded log-view">
    <Heading back={back} right={<StreakButton progress={progress} open={badges}/>}>Workout history</Heading>
    <h1 className="display">Your sessions<span className="text-lime">.</span></h1>
    {log.guests.length>0 && <div className="import-guests">
      <h2>{log.guests.length} guest {log.guests.length===1?'workout':'workouts'} on this device</h2>
      <p>Only move these workouts if they’re yours. They’ll leave guest history and sync to your account.</p>
      {log.importError && <p role="alert">Couldn’t move workouts. Your guest history is unchanged.</p>}
      <Button busy={log.importing} onClick={log.importGuests}>Move to my account</Button>
    </div>}
    {log.loadFailed && <button className="minor" onClick={log.retry}>Retry loading results</button>}
    {!log.results.length && !log.guests.length && !log.loadFailed && <div className="empty-log">
      <History size={42}/><h2>Start with your first session.</h2>
      <p>Workouts you finish or save early will appear here.</p>
      <Button onClick={back}>Go to my week</Button>
    </div>}
    {log.results.map(r=><button key={r.id} className="log-row" onClick={()=>open(r.id)}>
      <span>{stats(r).full?<CircleCheck size={21}/>:<Zap size={21}/>}</span>
      <div><strong>{r.title}</strong><small>{prettyDate(r.performed_on)} · {timeOfDay(r)} · {stats(r).full?'Complete':'Partial'}</small></div>
      <b>{clock(r.elapsed_seconds)}</b><ChevronRight size={17}/>
    </button>)}
    <footer className="mt-auto">{children}</footer>
  </main>
}
