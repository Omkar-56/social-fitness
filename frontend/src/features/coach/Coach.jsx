import {useEffect,useRef,useState} from 'react'
import {ArrowUp,ArrowUpRight,Camera,Check,ChevronRight,Dumbbell,HeartPulse,ImagePlus,Info,LoaderCircle,Salad,Sparkles,Square,Trash2,X} from 'lucide-react'
import {photoPreview} from '../../lib/photoPreview'
import {coachContext} from '../../../../shared/coachContext'
import {moves} from '../../../../shared/week'
import {Demo} from '../workout/Guide'
import {Sheet,Button} from '../../components/index.jsx'
import './coach.css'

const issues={
  missing_key:'Gemini isn’t connected. Food photo estimates and open-ended chat need a server key. Your message hasn’t gone to Google.',
  key_rejected:'Google rejected the key. Check the Gemini setup and try again.',
  access_denied:'Gemini access was denied. Check the project and key permissions.',
  quota:'Gemini’s request limit was reached. Wait a bit and try again.',
  model_unavailable:'This Gemini model isn’t available for the configured project.',
  timeout:'The coach took too long to reply. Try again.',
  invalid_response:'I couldn’t get a reliable answer. Try adding a portion size or rephrasing the question.',
  invalid_input:'Check the message and choose a JPG, PNG or WebP food photo.',
  too_large:'That photo is too large. Try a smaller one.',
  cancelled:'Reply stopped.',
  unavailable:'Couldn’t reach the coach. Check your connection and try again.'
}
const suggestions=[
  [Dumbbell,'Plan my workout','Show me my next workout with a warm-up and cool-down that fit my time.'],
  [Salad,'Suggest a meal','What is a simple protein-rich meal after training?'],
  [HeartPulse,'Something hurts','I feel pain during exercise. What should I do?']
]
function summary(item){
  const n=item.estimate
  const w=item.workout
  return (item.message+(n?' Estimate '+n.kcalLow+'-'+n.kcalHigh+' kcal, '+n.proteinLow+'-'+n.proteinHigh+' g protein. '+n.portions:'')
    +(w?' Session '+w.minutes+' min, '+w.moves.map(id=>moves[id][0]).join(', '):'')).slice(0,1600)
}
function previous(messages,includeLog){
  const history=[]
  for(const item of messages){
    if(item.source==='safety'||item.includeLog!==includeLog||!item.include){history.length=0;continue}
    if(item.source!=='gemini')continue
    history.push({role:'user',text:item.question},{role:'assistant',text:summary(item)})
  }
  return history.slice(-6)
}
const range=(lo,hi)=>lo===hi?lo:lo+'–'+hi
function Meal({data}){
  return <div className="meal">
    <small>Estimated total</small>
    <div><span><b>{data.kcalLow}–{data.kcalHigh}</b> kcal</span>
      <span><b>{range(data.proteinLow,data.proteinHigh)}</b> g protein</span></div>
    <p>{data.portions}</p>
    <small>Portions, oil and ingredients can change these estimates.</small>
  </div>
}
function Routine({data:w}){
  return <section className="coach-session" aria-label="Timed session">
    <h3>{w.minutes} min · Beginner session</h3>
    <p>Warm up · {w.warm} min</p><small>Walk in place and roll your shoulders.</small>
    <p>Main set · {w.main} min</p>
    <small>{w.rounds} {w.rounds===1?'round':'rounds'} · {w.work}s per move + {w.rest}s rest</small>
    <ol>{w.moves.map(id=><li key={id}>
      <details><summary>{moves[id][0]}</summary>
        <p>{moves[id][1]}</p><Demo id={id}/>
      </details>
    </li>)}</ol>
    <p>Cool down · {w.cool} min</p>
    <small>Slow your steps and let your breathing settle.</small>
    <small>Tap a move for form and video. Your saved week stays the same.</small>
  </section>
}
function Exchange({item,retry,latest}){
  return <article className="exchange">
    <div className="my-question">
      {item.photo&&<img src={item.photo} alt="Your meal"/>}
      <p>{item.question}</p>
    </div>
    <div className={'coach-reply '+(item.source||'')}>
      <strong><Sparkles size={16}/>{item.source==='safety'?'Safety guidance':item.source==='guide'?'Local guide':item.source==='gemini'?'Astra · Gemini':'Astra'}</strong>
      {item.pending?<p role="status" className="thinking"><LoaderCircle size={17} className="animate-spin"/> {item.photo?'Looking at your meal…':'Thinking…'}</p>:
        item.error?<><p role="alert">{issues[item.error]||issues.unavailable}</p>
          {latest&&<button className="minor text-lime" onClick={retry}>Try again</button>}</>:<>
          {item.estimate&&<Meal data={item.estimate}/>}
          <p>{item.message}</p>
          {item.workout&&<Routine data={item.workout}/>}
          {item.demo&&<div className="coach-demo">
            <b>{moves[item.demo][0]}</b>
            <p>{moves[item.demo][1]}</p>
            <Demo id={item.demo}/>
          </div>}
          {item.link&&<a href={item.link} target="_blank" rel="noreferrer">Read NHS guidance <ArrowUpRight size={15}/></a>}
        </>}
    </div>
  </article>
}

export function Coach({messages,setMessages,preferences,schedule,results,today,sharing,setSharing,children}){
  const [message,setMessage]=useState('')
  const [photo,setPhoto]=useState('')
  const [uploading,setUploading]=useState(false)
  const [error,setError]=useState('')
  const [configured,setConfigured]=useState(null)
  const {include,includeLog}=sharing
  const [clear,setClear]=useState(false)
  const [info,setInfo]=useState(false)
  const input=useRef(),file=useRef(),log=useRef(),controller=useRef()
  const busy=!!messages.at(-1)?.pending
  useEffect(()=>{
    let mounted=true
    async function status(){
      try{
        const res=await fetch('/api/coach/status',{cache:'no-store'})
        const info=await res.json()
        if(mounted)setConfigured(info.configured)
      }catch{if(mounted)setConfigured(null)}
    }
    status()
    const timer=setInterval(status,15000)
    window.addEventListener('focus',status)
    return ()=>{
      mounted=false
      clearInterval(timer)
      window.removeEventListener('focus',status)
      controller.current?.abort()
    }
  },[])
  useEffect(()=>{
    const box=log.current
    if(box)box.scrollTop=box.scrollHeight
  },[messages])
  async function attach(e){
    const chosen=e.target.files[0]
    e.target.value=''
    if(!chosen)return
    setUploading(true)
    setError('')
    try{setPhoto(await photoPreview(chosen))}
    catch(err){setError(err.message)}
    finally{setUploading(false)}
  }
  async function send(question,attachment,retry=false){
    if(busy||controller.current||uploading)return
    const text=question.trim()||(attachment?'Estimate the calories and protein in my meal.':'')
    if(!text)return
    const before=retry?messages.slice(0,-1):messages
    const pending={id:crypto.randomUUID(),question:text,photo:attachment,pending:true,include,includeLog}
    const abort=new AbortController()
    controller.current=abort
    setMessages([...before.slice(-15),pending])
    if(!retry){setMessage('');setPhoto('')}
    setError('')
    let result
    try{
      const res=await fetch('/api/coach',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({message:text,photo:attachment,preferences:include?preferences:undefined,
          training:include?coachContext(schedule,results,today,includeLog):undefined,
          history:include?previous(before,includeLog):[]}),
        signal:AbortSignal.any([abort.signal,AbortSignal.timeout(31000)])})
      const json=await res.json()
      result=res.ok?json:{error:json.error||'unavailable'}
      if(result.source==='gemini')setConfigured(true)
      if(result.error==='missing_key')setConfigured(false)
    }catch{result={error:abort.signal.aborted?'cancelled':'unavailable'}}
    finally{controller.current=null}
    setMessages(items=>items.map(item=>item.id===pending.id?{...item,...result,pending:false}:item))
  }
  function reset(){
    controller.current?.abort()
    setMessages([])
    setMessage('')
    setPhoto('')
    setError('')
    setClear(false)
  }
  return <main className="view padded coach">
    <header className="coach-top">
      <i><Sparkles size={21}/></i>
      <div><strong>Astra</strong><small>{configured===true?'Gemini configured':configured===false?'Local tips · Gemini off':'Fitness & food'}</small></div>
      <button className="round" aria-label="Coach setup and privacy" onClick={()=>setInfo(true)}><Info size={18}/></button>
      {!!messages.length&&<button className="round" aria-label="Clear chat" onClick={()=>setClear(true)}><Trash2 size={17}/></button>}
    </header>
    <div className="chat-log" role="log" aria-label="Conversation" aria-live="polite" ref={log}>
      {!messages.length?<div className="chat-start">
        <div className="coach-title"><h1 className="display">Ask Astra<span>.</span></h1>
          <p>Training, food and recovery. Where do you want to start?</p></div>
        <button className="analyze" onClick={()=>file.current.click()} disabled={uploading}>
          <Camera size={25}/><span>Check a meal photo<small>Estimate calories and protein</small></span><ArrowUpRight size={20}/>
        </button>
        {suggestions.map(([Icon,label,text])=><button className="starter" key={label} onClick={()=>{
          setMessage(text);input.current.focus()
        }}><Icon size={20}/>{label}<ChevronRight size={17}/></button>)}
      </div>:messages.map((item,i)=><Exchange key={item.id} item={item} latest={i===messages.length-1}
        retry={()=>send(item.question,item.photo,true)}/>)}
    </div>
    <div className="compose-chat">
      {error&&<p className="error" role="alert">{error}</p>}
      {photo&&<div className="meal-attachment">
        <img src={photo} alt="Selected meal"/><span>Food photo<small>Add portions for a better estimate.</small></span>
        <button aria-label="Remove photo" className="round" onClick={()=>setPhoto('')}><X size={17}/></button>
      </div>}
      {!messages.length&&<p className="chat-disclosure">{configured===false?
        'Connect Gemini for photo estimates and open chat. Local tips still work.':
        'Google may review messages and food photos. Leave out personal and medical details.'}</p>}
      <form onSubmit={e=>{e.preventDefault();send(message,photo)}}>
        <button type="button" className="chat-attach" disabled={uploading||busy} aria-label="Attach food photo" onClick={()=>file.current.click()}>
          {uploading?<LoaderCircle size={19} className="animate-spin"/>:<ImagePlus size={21}/>}
        </button>
        <input ref={file} type="file" hidden accept="image/jpeg,image/png,image/webp" onChange={attach}/>
        <textarea ref={input} aria-label="Message Astra" placeholder={photo?'What’s in my meal?':'Ask a question…'} value={message}
          rows={2} maxLength={1200} onChange={e=>setMessage(e.target.value)}
          onKeyDown={e=>{
            if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){
              e.preventDefault()
              send(message,photo)
            }
          }}/>
        {busy?<button type="button" className="chat-send" aria-label="Stop reply" onClick={()=>controller.current?.abort()}><Square size={15} fill="currentColor"/></button>:
          <button className="chat-send" aria-label="Send message" disabled={uploading||(!photo&&!message.trim())}><ArrowUp size={21}/></button>}
      </form>
    <div className="chat-options"><button aria-pressed={include} onClick={()=>setSharing({include:!include,includeLog:false})}>
        <i>{include&&<Check size={12} strokeWidth={3}/>}</i>Use plan & context</button>
        {include?<button aria-pressed={includeLog} onClick={()=>setSharing({...sharing,includeLog:!includeLog})}>
          <i>{includeLog&&<Check size={12} strokeWidth={3}/>}</i>Recent workouts</button>:<small>General guidance only</small>}</div>
    </div>
    {children}
    {info&&<Sheet title="Coach setup & privacy" onClose={()=>setInfo(false)}>
      <div className="coach-help">
        <h3>{configured?'Gemini key detected':'Connect Gemini'}</h3>
        {!configured&&<p>On Windows, run <code>npm run gemini:setup</code> from the project folder. Get a key from <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">Google AI Studio</a> and paste it into the private setup window. Never put a key in chat.</p>}
        <p>Run <code>npm run test:gemini</code> to compare three sample plans against preset routines. Detecting a key alone doesn’t verify that it works.</p>
        <h3>What gets shared</h3>
        <p>When connected, Coach sends your question and attached meal photo to Google. Plan context includes recent chat text, your goal, gear, time budgets, scheduled exercises and next session.</p>
        <p>Recent workouts is optional. Turn it on to share up to three results, including how recently you trained, moves, sets, active time and effort. Changing either setting starts fresh context.</p>
        <p>Google may review free-tier inputs. Avoid personal information, medical history and identifiable photos. Keep One holds chat in this tab only. Clear it or reload to remove it from the app.</p>
        <p>Estimates depend on portions and ingredients. For an injury or health condition, contact a clinician.</p>
        <Button onClick={()=>setInfo(false)} icon={Check}>Got it</Button>
      </div>
    </Sheet>}
    {clear&&<Sheet title="Clear this chat?" onClose={()=>setClear(false)}>
      <p className="mb-5">Remove this conversation and its photos from this app. Your workouts and group posts stay saved.</p>
      <Button onClick={reset} icon={Trash2}>Clear conversation</Button>
      <button className="minor w-full" onClick={()=>setClear(false)}>Cancel</button>
    </Sheet>}
  </main>
}
