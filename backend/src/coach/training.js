import {equipment,format,goals,lengths,localDate,minutesOn,moves,validPreferences} from '../../../shared/week.js'
import {makeWorkout} from '../../../shared/training.js'
import {buildPlan} from '../planning/planner.js'

const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max
const known=id=>typeof id==='string'&&Object.hasOwn(moves,id)
function allowed(ids,minutes,gear){
  return Array.isArray(ids)&&ids.length===format[minutes]?.count&&new Set(ids).size===ids.length&&
    ids.every(id=>known(id)&&(!moves[id][2]||gear.includes(moves[id][2])))
}

function readResult(row){
  if(!row||!lengths.includes(row.minutes)||!integer(row.daysAgo,0,36500)||
    !integer(row.activeSeconds,1,row.minutes*60)||!['easy','right','hard',null].includes(row.effort))return null
  const {count,rounds}=format[row.minutes]
  if(!Array.isArray(row.exercises)||row.exercises.length!==count||
    !row.exercises.every(e=>known(e?.move)&&integer(e.sets,0,rounds)&&integer(e.seconds,e.sets*40,rounds*40)))return null
  return {daysAgo:row.daysAgo,plannedMinutes:row.minutes,activeSeconds:row.activeSeconds,
    effort:row.effort,complete:row.exercises.every(e=>e.sets===rounds),
    exercises:row.exercises.map(e=>({name:moves[e.move][0],sets:e.sets,seconds:e.seconds}))}
}

// The browser is untrusted. Rebuild bounded context from recognized fields.
export function readTraining(data,p){
  if(!validPreferences(p)||!data)return null
  function readSession(s){
    if(!s||!p.days.includes(s.day)||!integer(s.inDays,-6,366))return null
    const restart=s.restart===true
    const minutes=restart?5:minutesOn(p,s.day)
    if(s.minutes!==minutes||!allowed(s.moves,minutes,restart?[]:p.gear))return null
    return {inDays:s.inDays,minutes,restart,moves:s.moves}
  }
  const week=Array.isArray(data.week)?data.week.slice(0,7).map(readSession).filter(Boolean):[]
  const recent=Array.isArray(data.recent)?data.recent.slice(0,3).map(readResult).filter(Boolean):undefined
  return {week,next:readSession(data.next),recent}
}

export const catalogue=Object.fromEntries(Object.entries(moves).map(([id,[name]])=>[id,name]))

// Timed replies use the actual player blocks, never a duration added up in prose.
export async function sessionCard(message,answer,preferences,training){
  const selected=training?.next
  const p=validPreferences(preferences)?preferences:null
  const budget=selected?.minutes??(p?minutesOn(p,p.days[0]):20)
  const explicit=message.match(/\b(\d{1,3})[\s-]*(?:min(?:ute)?s?)\b/i)
  const requested=explicit?Number(explicit[1]):(answer.minutes||selected?.minutes||(p?budget:10))
  const minutes=lengths.filter(m=>m<=Math.min(requested,budget)).at(-1)
  if(!minutes)return null
  const preference={goal:p?.goal||'habit',days:[0],minutes,gear:selected?.restart?[]:p?.gear||[]}
  const count=format[minutes].count
  let ids=selected?.moves.slice(0,count)
  if(!selected?.restart&&allowed(answer.alternative,minutes,preference.gear))ids=answer.alternative
  const start=localDate()
  if(!ids){
    const fallback=await buildPlan(preference,start,(_,list)=>list.map(()=>0))
    ids=fallback.sessions[0].moves
  }
  const {blocks,rounds}=makeWorkout({start,preferences:preference},{day:0,moves:ids})
  const warm=blocks[0].duration/60000,cool=blocks.at(-1).duration/60000
  const work=blocks[1].duration/1000,rest=blocks[2].duration/1000
  const main=rounds*ids.length*(work+rest)/60
  if(warm+main+cool!==minutes||blocks.reduce((sum,b)=>sum+b.duration,0)!==minutes*60000)throw Error('Invalid session timing')
  return {minutes,warm,cool,main,work,rest,rounds,moves:ids}
}

const timeWords=/\b(?:minutes?|mins?|seconds?|secs?|rounds?|intervals?|reps?)\b|\d+\s*(?:s\b|m\b|:\d\d)/i
export async function attachTraining(reply,answer,message,p,training){
  if(reply.estimate)return reply
  const timed=answer.timed===true||(
    /\b(workout|session|routine|training|circuit)\b/i.test(message)&&
    /\b(warm[- ]?up|cool[- ]?down|rounds?|intervals?)\b/i.test(reply.message)&&timeWords.test(reply.message))
  if(timed){
    const card=await sessionCard(message,answer,p,training)
    if(!card)return {source:'guide',message:'The shortest timed routine here is five minutes. Would a brief movement tip help instead?'}
    reply.workout=card
    if(timeWords.test(reply.message)||/\d/.test(reply.message)){
      const gear=card.moves.map(id=>equipment[moves[id][2]]).filter(Boolean)
      const focus=validPreferences(p)?'Your goal is “'+goals[p.goal][0]+'”. ':''
      reply.message=focus+(gear.length?'For this session, use '+gear.join(' and ').toLowerCase()+'.':'This session needs no equipment.')+' Keep the pace comfortable.'
    }
  }
  if(known(answer.demo))reply.demo=answer.demo
  return reply
}
