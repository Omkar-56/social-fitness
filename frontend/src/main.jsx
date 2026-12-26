import { createRoot } from 'react-dom/client'
import { useEffect, useRef, useState } from 'react'
import '@fontsource-variable/manrope'
import '@fontsource/anton/latin-400.css'
import './style.css'
import { Welcome, Wizard, Button, Logo } from './components/index.jsx'
import { Account, supabase, getPlan, storePlan } from './features/account/Account.jsx'
import { Editor, Plan } from './features/plan/Plan.jsx'
import { initial, localDate, validPlan } from '../../shared/week'

import { currentWeek } from '../../shared/schedule'
import { stopReminders } from './features/home/Reminders.jsx'

const guestKey='keepone.guest.week.v1'
function guestPlan(){
  try {
    const plan=JSON.parse(localStorage.getItem(guestKey))
    return validPlan(plan)?plan:null
  } catch { return null }
}

function App(){
  const [saved,setSaved]=useState(guestPlan)
  const [view,setView]=useState(saved?'saved':'welcome')
  const [plan,setPlan]=useState(saved)
  const [original,setOriginal]=useState(null)
  const [step,setStep]=useState(0)
  const [answers,setAnswers]=useState(initial)
  const [start,setStart]=useState(()=>localDate())
  const [modal,setModal]=useState(null)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const [persistent,setPersistent]=useState(true)
  const [user,setUser]=useState(null)
  const request=useRef()
  const identity=useRef(null)
  const main=useRef()
  const [returnToGroups,setReturnToGroups]=useState(false)

  function cancel(){
    request.current?.abort()
    request.current=null
    setModal(null)
    setBusy(false)
    setError('')
  }
  function begin(p=initial){
    cancel()
    setOriginal(null)
    setAnswers(p)
    setStart(localDate())
    setStep(0)
    setView('quiz')
  }
  function restore(){
    cancel()
    setOriginal(null)
    setPlan(saved)
    if(saved) setView('saved')
    else if(user) setView('member')
    else setView('welcome')
  }
  async function changeUser(next){
    const id=next?.id||null
    identity.current=id
    cancel()
    setOriginal(null)
    setUser(next)
    const local=guestPlan()
    if(!next){
      setReturnToGroups(false)
      setSaved(local);setPlan(local);setView(local?'saved':'welcome')
      return
    }
    setView('loading')
    try {
      const cloud=await getPlan(next)
      if(identity.current!==id)return
      setSaved(cloud||null)
      if(cloud){setPlan(cloud);setView('saved')}
      else if(local){setPlan(local);setAnswers(local.preferences);setStart(local.start);setView('preview')}
      else begin()
    } catch {
      if(identity.current===id) setView('unavailable')
    }
  }
  useEffect(()=>{
    if(!supabase)return
    const {data}=supabase.auth.onAuthStateChange((event,session)=>{
      if((session?.user.id||null)!==identity.current) {
        // Defer database calls until the auth client releases its session lock.
        setTimeout(()=>changeUser(session?.user||null),0)
      }
    })
    return ()=>data.subscription.unsubscribe()
  },[])
  useEffect(()=>{
    if(view==='saved'&&user)setReturnToGroups(false)
    main.current.scrollTo(0,0)
    window.scrollTo(0,0)
    main.current.focus({preventScroll:true})
  },[view,step,plan])
  async function generate(p){
    const controller=new AbortController()
    request.current=controller
    setBusy(true)
    setError('')
    try {
      const res=await fetch('/api/plan',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({preferences:p,start:modal==='edit'?currentWeek(plan,localDate()).start:start}),
        signal:AbortSignal.any([controller.signal,AbortSignal.timeout(20000)])})
      if(!res.ok) throw Error()
      const next=await res.json()
      if(!validPlan(next)) throw Error()
      if(controller.signal.aborted)return
      if(modal==='edit' && !original) setOriginal({plan,view})
      setPlan(next)
      setModal(null)
      setView('preview')
    } catch {
      if(!controller.signal.aborted)setError('Couldn’t build your week. Your choices are still here. Please try again.')
    } finally {
      if(request.current===controller){request.current=null;setBusy(false)}
    }
  }
  function revert(){
    cancel()
    setPlan(original.plan)
    setView(original.view)
    setOriginal(null)
  }
  async function accept(){
    setBusy(true)
    setError('')
    if(user){
      try {
        await storePlan(user,plan)
        if(identity.current!==user.id)return
        try { if(JSON.stringify(guestPlan())===JSON.stringify(plan))localStorage.removeItem(guestKey) } catch {}
      } catch {
        setBusy(false)
        setError('Couldn’t save to your account. Your preview is still here. Try again.')
        return
      }
    } else {
      try {localStorage.setItem(guestKey,JSON.stringify(plan));setPersistent(true)}
      catch {setPersistent(false)}
    }
    setBusy(false);setSaved(plan);setOriginal(null);setView('saved')
  }
  function previous(){
    cancel()
    if(original) revert()
    else if(view==='preview'){
      setStep(2);setView('quiz');setAnswers(plan.preferences);setStart(plan.start)
    } else if(step) setStep(step-1)
    else restore()
  }
  const signOut=async()=>{
    try {await stopReminders()} catch { /* Signing out must remain possible offline. */ }
    const {error}=await supabase.auth.signOut({scope:'local'})
    if(error){setModal(null);setError('Sign out failed. Please try again.')}
  }
  return <div className="frame" ref={main} tabIndex={-1}>
    {view==='welcome' && <Welcome onStart={()=>begin()} account={setModal}/>}
    {view==='quiz' && <Wizard key={step} step={step} value={answers} start={start}
      onChange={setAnswers} onNext={()=>step===2?generate(answers):setStep(step+1)}
      onBack={previous} busy={busy} error={error}/>}
    {(view==='preview'||view==='saved') && <Plan key={view} plan={plan}
      initialTab={user&&returnToGroups?'groups':'home'}
      openGroupAccount={mode=>{setReturnToGroups(true);setModal(mode)}} accepted={view==='saved'} revised={!!original}
      onBack={()=>{if(!busy)view==='saved'?begin(plan.preferences):previous()}} onAccount={()=>setModal(user?'account':'signup')}
      onAdjust={()=>{if(!busy){setModal('edit');setError('')}}} onRevert={revert}
      onSave={accept} busy={busy} account={user} error={modal?null:error} persistent={persistent}/>}
    {['unavailable','loading','member'].includes(view) && <main className="view padded justify-center gap-6">
      <Logo/>
      {view==='loading'?<p role="status">Opening your plan…</p>:<>
        <h1 className="display">{view==='member'?'Plan your week':'Couldn’t load your week'}</h1>
        <Button onClick={()=>view==='member'?begin():changeUser(user)}>{view==='member'?'Get started':'Try again'}</Button>
        <button className="minor" onClick={signOut}>Sign out</button>
      </>}
      {error && <p role="alert">{error}</p>}
    </main>}
    {modal==='edit' && <Editor value={plan.preferences} start={currentWeek(plan,localDate()).start} onBuild={generate} onClose={cancel} busy={busy} error={error}/>}
    {modal && modal!=='edit' && <Account initialMode={modal} close={()=>{setReturnToGroups(false);cancel()}} user={user} hasPlan={!!saved}
       signOut={signOut} newWeek={()=>begin(saved?.preferences)}/>}
  </div>
}

createRoot(document.getElementById('root')).render(<App/>)
