import {localDate, weekDates} from './week.js'
import {makeWorkout, matches, stats, validRun} from './training.js'

// Date-only arithmetic avoids 23- and 25-hour days during timezone changes.
const daysApart=(later,earlier)=>Math.round((Date.parse(later)-Date.parse(earlier))/86400000)
export function currentWeek(plan,today) {
  const offset=Math.max(0,Math.floor(daysApart(today,plan.start)/7))*7
  if(!offset)return plan
  const start=weekDates(plan.start)[0]
  start.setDate(start.getDate()+offset)
  return {...plan,start:localDate(start)}
}

export const runKey=(w,owner)=>['keepone.run',owner||'guest',w.scheduled,w.minutes,...w.session.moves].join('.')

function gentle(week,s) {
  const session={...s,title:'Easy restart',moves:['walk','circle','toe'],light:true}
  const preferences={...week.preferences,minutes:5,daily:undefined}
  return {...makeWorkout({...week,preferences},session),gentle:true}
}

// A day can earn a single check even if the session is repeated. Look at
// both the original and the restart variant after a plan has been completed.
export function scheduleFor(plan,results,today,checkpoint=()=>null){
  const week=currentWeek(plan,today)
  const last=results.find(r=>r.performed_on<=today && (stats(r).full || r.active_seconds>=60))
  const reference=last?.performed_on || plan.start
  // Seven days between regular weekly appointments is not a missed session.
  const gap=daysApart(today,reference)
  const afterBreak=gap>=7 && (!last || gap>7 || week.sessions.length>1)
  function slot(w,s){
    const original=makeWorkout(w,s)
    const light=gentle(w,s)
    const attempts=results.filter(r=>matches(r,original)||matches(r,light))
    const record=attempts.find(r=>stats(r).full)||attempts[0]
    const done=!!record && stats(record).full
    const workout=record && matches(record,light)?light:original
    for(const option of [original,light]){
      const draft=checkpoint(option)
      if(validRun(option,draft) && !results.some(r=>r.id===draft.id)){
        return {workout:option,record,done,draft}
      }
    }
    return {workout,record,done}
  }
  const slots=week.sessions.map(s=>slot(week,s))
  const current=slots.find(x=>x.workout.scheduled===today)
  let upcoming=week
  let next=slots.find(x=>x.workout.scheduled>today && !x.done)
  // Rest days allow doing a future workout early, even across week boundaries.
  // Each completely finished week accounts for at least one distinct result.
  while(!next){
    const date=weekDates(upcoming.start)[0]
    date.setDate(date.getDate()+7)
    upcoming={...week,start:localDate(date)}
    next=upcoming.sessions.map(s=>slot(upcoming,s)).find(x=>!x.done)
  }
  const recommended=current||next
  if(afterBreak && !recommended.done && !recommended.draft){
    recommended.workout=gentle(current?week:upcoming,recommended.workout.session)
  }
  return {week,slots,current,next,completed:slots.filter(x=>x.done).length}
}
