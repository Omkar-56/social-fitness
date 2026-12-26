import {useEffect,useState} from 'react'
import {Bell,BellRing,Check} from 'lucide-react'
import {weekDates} from '../../../../shared/week'
import {Button,Sheet} from '../../components/index.jsx'
import {readStored,writeStored} from '../../lib/storage'

const key='keepone.reminders.v1'
const supported=window.isSecureContext && 'Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window
const weekday=['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
const zone=()=>Intl.DateTimeFormat().resolvedOptions().timeZone
const permission=()=>supported?Notification.permission:'unsupported'

async function send(input){
  const response=await fetch('/api/reminders',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify(input),signal:AbortSignal.timeout(10000)})
  if(!response.ok)throw Error()
}

async function save(settings,subscription){
  const {token,days,time,zone}=settings
  await send({optIn:true,token,days,time,zone,subscription})
  if(!writeStored(key,settings)){
    await send({optIn:false,token})
    throw Error()
  }
}

// Unsubscribe locally even when the scheduling server is offline.
export async function stopReminders(){
  const setting=readStored(key)
  if(!setting)return
  const results=await Promise.allSettled([
    send({optIn:false,token:setting.token}),
    (async()=>{
      const registration=await navigator.serviceWorker.getRegistration('/')
      const sub=await registration?.pushManager.getSubscription()
      if(sub)await sub.unsubscribe()
    })()
  ])
  if(results[0].status==='rejected'){
    writeStored(key,{...setting,stopping:true})
    if(results[1].status==='rejected')throw Error()
  }else writeStored(key,null)
}

function applicationKey(value){
  const decoded=atob(value.replace(/-/g,'+').replace(/_/g,'/'))
  return Uint8Array.from(decoded,char=>char.charCodeAt(0))
}

export function Reminders({week,owner='guest'}){
  const dates=weekDates(week.start)
  const available=week.sessions.map(s=>dates[s.day].getDay())
  const [open,setOpen]=useState(false)
  const [saved,setSaved]=useState(()=>readStored(key))
  const [days,setDays]=useState([])
  const [time,setTime]=useState('')
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const [perm,setPerm]=useState(permission)
  const enabled=saved && !saved.stopping && saved.owner===owner && perm==='granted'

  useEffect(()=>{
    let active=true
    // Keep only days that are still in the accepted plan. New days always require a tap.
    async function reconcile(){
      const old=readStored(key)
      const state=permission()
      if(active)setPerm(state)
      if(!old)return
      try {
        const keep=old.days.filter(day=>available.includes(day))
        if(state!=='granted'||old.owner!==owner||!keep.length||old.stopping){
          await stopReminders()
        }else{
          const registration=await navigator.serviceWorker.getRegistration('/')
          const subscription=await registration?.pushManager.getSubscription()
          if(!active)return
          if(!subscription)await stopReminders()
          else if(old.zone!==zone()||keep.length!==old.days.length){
            await save({...old,days:keep,zone:zone()},subscription)
          }
        }
        if(active)setSaved(readStored(key))
      }catch{if(active)setError('Couldn’t update the reminder schedule. Please try again.')}
    }
    reconcile()
    window.addEventListener('online',reconcile)
    window.addEventListener('focus',reconcile)
    return ()=>{
      active=false
      window.removeEventListener('online',reconcile)
      window.removeEventListener('focus',reconcile)
    }
  },[owner,week.start,week.sessions])

  function show(){
    setPerm(permission())
    setTime(enabled?saved.time:'08:00')
    setDays(enabled?saved.days.filter(d=>available.includes(d)):available)
    setOpen(true)
  }
  async function enable(){
    if(import.meta.env.CALENDAR_REMINDERS){
      const next=new Date()
      const [hour,minute]=time.split(':').map(Number)
      next.setHours(hour,minute,0,0)
      while(next<=new Date()||!days.includes(next.getDay()))next.setDate(next.getDate()+1)
      const pad=n=>String(n).padStart(2,'0')
      const start=String(next.getFullYear())+pad(next.getMonth()+1)+pad(next.getDate())+'T'+time.replace(':','')+'00'
      const codes=['SU','MO','TU','WE','TH','FR','SA']
      const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Keep One//Workout//EN','BEGIN:VEVENT',
        'UID:'+crypto.randomUUID()+'@keepone','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z',
        'DTSTART:'+start,'DURATION:PT5M','RRULE:FREQ=WEEKLY;BYDAY='+days.map(d=>codes[d]).join(','),
        'SUMMARY:Keep One workout','URL:'+location.origin,'BEGIN:VALARM','TRIGGER:PT0S','ACTION:DISPLAY',
        'DESCRIPTION:Time for your workout','END:VALARM','END:VEVENT','END:VCALENDAR','']
      const link=document.createElement('a')
      link.href=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/calendar;charset=utf-8'}))
      link.download='keep-one.ics'
      link.click()
      setTimeout(()=>URL.revokeObjectURL(link.href),30000)
      setOpen(false)
      return
    }
    setBusy(true)
    setError('')
    try {
      const state=permission()==='granted'?'granted':await Notification.requestPermission()
      setPerm(state)
      if(state!=='granted'){
        if(state!=='denied')setError('Reminders are off. Enable notifications when you’re ready.')
        return
      }
      const response=await fetch('/api/reminders/key',{cache:'no-store',signal:AbortSignal.timeout(10000)})
      if(!response.ok)throw Error()
      const data=await response.json()
      await navigator.serviceWorker.register('/sw.js')
      const {pushManager}=await navigator.serviceWorker.ready
      const subscription=await pushManager.getSubscription()||await pushManager.subscribe({
        userVisibleOnly:true,applicationServerKey:applicationKey(data.key)
      })
      const next={token:saved?.token||crypto.randomUUID(),owner,days,time,zone:zone()}
      await save(next,subscription)
      setSaved(next)
      setOpen(false)
    }catch{
      setError('Couldn’t save reminders. Check your connection and browser notification settings.')
    }finally{setBusy(false)}
  }
  async function disable(){
    setBusy(true)
    setError('')
    try{
      await stopReminders()
      setSaved(null)
      setOpen(false)
    }catch{setError('Couldn’t turn reminders off. Try again or block notifications in browser settings.')}
    finally{setBusy(false)}
  }
  return <>
    <button className={'round'+(enabled?' text-lime':'')} onClick={show} aria-label="Workout reminders" aria-pressed={!!enabled}>
      {enabled?<BellRing size={20}/>:<Bell size={20}/>}
    </button>
    {open && <Sheet title="Workout reminders" onClose={()=>{if(!busy)setOpen(false)}}>
      {!import.meta.env.CALENDAR_REMINDERS&&perm==='unsupported'?<p>This browser doesn’t support push notifications. Try a supported browser on HTTPS or localhost.</p>:
        !import.meta.env.CALENDAR_REMINDERS&&perm==='denied'?<p>Notifications are blocked. To use reminders, allow notifications in your browser’s site settings.</p>:
        <fieldset disabled={busy}>
          <p className="mb-5">{import.meta.env.CALENDAR_REMINDERS?'Open the downloaded file in your calendar to add weekly reminders. Edit or remove them in your calendar.':(enabled?'On for this browser.':'Off by default.')+' Get one notification on each day you choose.'}</p>
          <h3 className="font-bold mb-2">Workout days</h3>
          <div className="flex gap-2 flex-wrap" role="group" aria-label="Reminder days">
            {available.map(d=><button key={d} className="duration px-3" aria-pressed={days.includes(d)}
              onClick={()=>setDays(days.includes(d)?days.filter(x=>x!==d):[...days,d])}>{weekday[d]}</button>)}
          </div>
          <label className="block mt-5">Remind me at
            <input type="time" value={time} onChange={e=>setTime(e.target.value)}/>
          </label>
          <p className="mt-2 mb-6 text-sm">Local time · {zone().replaceAll('_',' ')}</p>
          <Button busy={busy} disabled={busy||!time||!days.length} onClick={enable} icon={enabled?Check:Bell}>
            {import.meta.env.CALENDAR_REMINDERS?'Download calendar file':enabled?'Save changes':'Turn on reminders'}
          </Button>
        </fieldset>}
      {error && <p className="error mt-3" role="alert">{error}</p>}
      {saved && <button className="minor mt-2 w-full" disabled={busy} onClick={disable}>Turn off reminders</button>}
    </Sheet>}
  </>
}
