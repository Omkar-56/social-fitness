import {useState} from 'react'
import {ArrowUpRight, Bolt, ChevronRight, Crown, Flame, Gem, LockKeyhole, Orbit, Sparkles, Trophy} from 'lucide-react'
import {badges} from '../../../../shared/progress'
import {Back,Button,Sheet} from '../../components/index.jsx'
import './progress.css'

const symbols={first:Bolt,week:Flame,month:Orbit,quarter:Gem,half:Trophy,year:Crown}
const nice=date=>new Date(date+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})
export function Medal({id,locked=false}){
  const Icon=symbols[id]
  return <span aria-hidden="true" className={'medal medal-'+id+(locked?' locked':'')}>
    <Icon size={31} strokeWidth={2.2}/>{locked&&<i><LockKeyhole size={12}/></i>}
  </span>
}
export function StreakButton({progress:p,open}){
  return <button className="streak-chip" onClick={open} aria-label="Streak and badges">
    <Flame size={18} fill={p.active?'currentColor':'none'}/>
    {p.active?p.current?p.current+'d':'Started':'Badges'}
  </button>
}
export function Award({progress,record,open}){
  const award=badges.findLast(b=>progress.earned[b.id]===record.performed_on)
  if(!award)return null
  return <button className="award" onClick={open}>
    <Medal id={award.id}/><span><small>Badge earned · {award.label}</small>{award.name}</span>
    <ChevronRight size={18}/>
  </button>
}
export function Badges({progress:p,back,share}){
  const [selected,select]=useState(null)
  const count=Object.keys(p.earned).length
  return <main className="view padded collection">
    <header className="flex items-center justify-between"><Back onClick={back}/><strong>Consistency</strong><Flame className="text-lime mr-2"/></header>
    <div className="streak-stat">
      <p className="day-stamp">Current streak</p>
      <h1 className="display">{p.active?p.current?p.current+(p.current===1?' day':' days'):'Day one':p.days?'Fresh start':'Start here'}<span>.</span></h1>
      <p>{p.active?'Complete another workout by '+nice(p.due)+' to keep going.':p.days?'Your badges are still yours. Start a new streak with your next workout.':'Finish a workout to unlock your first badge.'}</p>
      <div><b>Best <em>{p.best} {p.best===1?'day':'days'}</em></b><b>Days trained <em>{p.days}</em></b></div>
    </div>
    <div className="flex items-center justify-between mt-6"><h2>My badges</h2><small>{count} of {badges.length} earned</small></div>
    {!!count && <p className="mt-1 text-sm">Tap an earned badge to share with a group.</p>}
    <div className="medals">
      {badges.map(b=><button key={b.id} onClick={()=>select(b)} aria-label={b.name+', '+b.label+(p.earned[b.id]?', earned':', locked')}>
        <Medal id={b.id} locked={!p.earned[b.id]}/><strong>{b.name}</strong><small>{b.label}</small>
      </button>)}
    </div>
    <p className="streak-note">A streak measures the time between your first and latest completed workouts. Train at least once every seven days. Rest days are part of it.</p>
    {p.next && <button className="next-award" onClick={()=>select(p.next)}><Sparkles size={17}/>Next up · {p.next.label}<ChevronRight size={16}/></button>}
    {selected && <Sheet title={selected.name} onClose={()=>select(null)}>
      <div className="medal-detail">
        <Medal id={selected.id} locked={!p.earned[selected.id]}/>
        <strong>{selected.label}</strong>
        {p.earned[selected.id]?<p>Earned on {nice(p.earned[selected.id])}</p>:<p>{selected.id==='first'?'Complete all sets of one workout.':'Keep your streak going for '+selected.label+' and complete a workout at that milestone.'}</p>}
        {selected===p.next&&p.nextDate&&<small>Earliest unlock · {nice(p.nextDate)}</small>}
      </div>
      {p.earned[selected.id]&&<Button icon={ArrowUpRight} onClick={()=>share(selected.id)}>Share with a group</Button>}
    </Sheet>}
  </main>
}
