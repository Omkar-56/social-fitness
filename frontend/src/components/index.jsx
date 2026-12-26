import { useEffect, useRef } from 'react'
import { ArrowRight, ArrowLeft, X, Check, Footprints, Dumbbell, Activity, PersonStanding, StretchHorizontal, CircleDashed, Sparkles, LoaderCircle, BicepsFlexed } from 'lucide-react'
import { goals, equipment, lengths, weekDates, weekTotal, minutesOn } from '../../../shared/week'

export function Logo(){
  return <div className="flex items-center gap-2 font-extrabold text-[23px] tracking-[-.06em]">
    <svg className="text-lime w-8" viewBox="0 0 32 22" fill="currentColor" aria-hidden="true"><path d="M0 0h10l9 11-9 11H0l9-11zm13 0h10l9 11-9 11H13l9-11z"/></svg>Keep One
  </div>
}
export function Button({children,icon:Icon=ArrowRight,busy,...props}){
  return <button className="primary" disabled={busy} {...props}>
    {children}
    {busy ? <LoaderCircle className="animate-spin"/> : Icon && <Icon size={21} strokeWidth={2.4}/>}
  </button>
}
export function Back({onClick}) {
  return <button className="round" onClick={onClick} aria-label="Back"><ArrowLeft size={21}/></button>
}
export function Sheet({title,onClose,children}){
  const ref=useRef(null)
  useEffect(()=>{
    const element=ref.current
    element.showModal()
    return ()=>element.close()
  },[])
  return <dialog className="sheet" ref={ref} aria-labelledby="sheet-title" onCancel={e=>{e.preventDefault();onClose()}}
    onClick={e=>{if(e.target===ref.current)onClose()}}>
    <div className="sheet-body">
      <div className="flex items-center justify-between gap-3 mb-4">
        <h2 className="text-[1.48rem] tracking-tight font-extrabold leading-tight" id="sheet-title">{title}</h2>
        <button className="round shrink-0" aria-label="Close" onClick={onClose}><X size={19}/></button>
      </div>
      {children}
    </div>
  </dialog>
}
export function Welcome({onStart,account}){
  return <main className="view welcome">
    <header className="flex justify-between items-center">
      <Logo/><button className="text-button" onClick={()=>account('signin')}>Sign in</button>
    </header>
    <div className="art"><img alt="" src="/stride.png"/><span aria-hidden="true"/></div>
    <div className="welcome-copy">
      <h1 className="display">Your week.<br/><span className="text-lime">Your pace.</span></h1>
      <p>Get a beginner workout plan that fits your schedule, goals and gear.</p>
    </div>
    <div className="welcome-actions">
      <Button onClick={onStart}>Start as a guest</Button>
      <button className="minor w-full" onClick={()=>account('signup')}>Create an account</button>
    </div>
  </main>
}
const stepCopy=[
  ['What’s your goal','Pick one for now. You can change it later.'],
  ['When are you free','Choose any days in the next week. Even one works.'],
  ['What’s on hand','Pick all the gear you can use. Bodyweight works too.']
]
const icons={habit:Footprints,strength:BicepsFlexed,cardio:Activity,mobility:PersonStanding,
  none:PersonStanding,mat:StretchHorizontal,weights:Dumbbell,band:CircleDashed}

function Choice({id,label,description,on,change,multi}){
  const Icon=icons[id]
  return <button type="button" className="pick" aria-pressed={on} onClick={change}>
    <Icon className="choice-icon" size={25} strokeWidth={1.8}/>
    <span className="flex-1"><strong>{label}</strong>{description && <small>{description}</small>}</span>
    <span className={'select-mark '+(multi?'squared':'')}>{on && <Check size={15} strokeWidth={3}/>}</span>
  </button>
}

function toggle(list,id) {
  return list.includes(id) ? list.filter(v=>v!==id) : [...list,id]
}
export function Questions({step,value,onChange,start,compact=false}) {
  const p=value, set=patch=>onChange({...p,...patch})
  if(step===0) return <div className="options" role="group" aria-label="Goal">
    {Object.entries(goals).map(([id,[label,description]])=>
      <Choice key={id} id={id} label={label} description={compact?null:description}
        on={p.goal===id} change={()=>set({goal:id})}/>)}
  </div>
  if(step===1) return <div className="when">
    <div className="flex items-center justify-between mb-2">
        <h2>Workout days</h2>
        {p.days.join(',')==='0,2,4'
          ? <button type="button" className="text-button text-lime" onClick={()=>set({days:[]})}>Clear days</button>
          : <button type="button" className="text-button text-lime" onClick={()=>set({days:[0,2,4]})}>Suggest 3 days</button>}
    </div>
    <div className="grid grid-cols-7 gap-1.5" role="group" aria-label="Workout days">
      {weekDates(start).map((date,i)=><button className="day" type="button" key={i}
        aria-pressed={p.days.includes(i)} aria-label={date.toLocaleDateString('en-GB',{weekday:'long',month:'long',day:'numeric'})}
        onClick={()=>set({days:toggle(p.days,i).sort((a,b)=>a-b)})}>
        <small>{date.toLocaleDateString('en-GB',{weekday:'short'}).slice(0,2)}</small>{date.getDate()}
      </button>)}
    </div>
    <small className="mt-3 block" aria-live="polite">{!p.days.length ? 'Pick at least one day to continue.' :
      p.days.length+' '+(p.days.length===1?'session':'sessions')+' · '+weekTotal(p)+' min this week'}</small>
    <h2 className={compact?'mt-4':'mt-7'}>How much time can you give each day?</h2>
    <p className="daily-explainer">Total time, including warm-up, rests and cool-down.</p>
    {!p.daily?<div className="grid grid-cols-4 gap-2" role="group" aria-label="Total minutes per day">
      {lengths.map(n=><button className="duration" type="button" key={n} aria-pressed={p.minutes===n}
        onClick={()=>set({minutes:n})}>{n} min</button>)}
    </div>:<div className="budgets">
      {p.days.map(day=><label key={day}>
        {weekDates(start)[day].toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'short'})}
        <select value={minutesOn(p,day)} onChange={e=>set({daily:{...p.daily,[day]:Number(e.target.value)}})}>
          {lengths.map(n=><option key={n} value={n}>{n} min</option>)}
        </select>
      </label>)}
    </div>}
    {!!p.days.length && (p.days.length>1 || p.daily) && <button type="button" className="text-button text-lime"
      onClick={()=>set(p.daily?{minutes:minutesOn(p,p.days[0]),daily:undefined}:{daily:{}})}>
      {p.daily?'Use the same time each day':'Set time by day'}
    </button>}
  </div>
  return <div className="options" role="group" aria-label="Available equipment">
    {Object.entries({none:'No equipment',...equipment}).map(([id,label])=>
      <Choice key={id} id={id} label={label} multi on={id==='none' ? !p.gear.length : p.gear.includes(id)}
        change={()=>set({gear:id==='none'?[]:toggle(p.gear,id)})}/>)}
  </div>
}
export function Wizard({step,value,start,onChange,onNext,onBack,busy,error}){
  const [heading,sub]=stepCopy[step]
  return <main className="view padded wizard">
    <header className="flex items-center gap-4">
      <Back onClick={onBack}/>
      <div className="flex gap-1.5 flex-1" aria-hidden="true">
        {[0,1,2].map(n=><i key={n} className={'h-1.5 flex-1 rounded '+(n<=step?'bg-lime':'bg-white/15')}/>)}
      </div>
      <span className="text-sm font-bold tabular-nums">0{step+1} <span className="text-muted">/ 03</span></span>
    </header>
    <div className="step-heading">
      <h1 className="display">{heading}<span className="text-lime">?</span></h1>
      <p>{sub}</p>
    </div>
    <fieldset disabled={busy}><Questions step={step} value={value} start={start} onChange={onChange}/></fieldset>
    <footer className="mt-auto pt-5">
      {error && <p className="error" role="alert">{error}</p>}
      {step===2 && <p className="text-center text-sm mb-3">You can adjust your week before saving.</p>}
      <Button disabled={busy || !value.days.length && step===1} busy={busy} onClick={onNext} icon={step===2?Sparkles:ArrowRight}>
        {step===2 ? busy?'Building your week…':'See my week' : 'Continue'}
      </Button>
    </footer>
  </main>
}
