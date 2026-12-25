import {test} from 'node:test'
import assert from 'node:assert/strict'
import {scheduleFor,currentWeek} from '../shared/schedule.js'
import {advance,startRun,summarize} from '../shared/training.js'
import {initial} from '../shared/week.js'

const plan={start:'2026-12-28',preferences:initial,sessions:initial.days.map(day=>({
  day,title:'Move',moves:['march','heels','raise','walk']
}))}
function result(w,ms=600000){
  return summarize(w,advance(w,startRun(w),ms),new Date(w.scheduled+'T11:00:00'))
}

test('rest and missed days offer the next session across a year and week boundary',()=>{
  const rest=scheduleFor(plan,[],'2026-12-29')
  assert.equal(rest.current,undefined)
  assert.equal(rest.next.workout.scheduled,'2026-12-30')
  assert.equal(rest.next.workout.minutes,10)
  const sunday=scheduleFor(plan,[],'2027-01-03')
  assert.equal(sunday.next.workout.scheduled,'2027-01-04')
  assert.equal(currentWeek(plan,'2027-01-13').start,'2027-01-11')
})

test('seven days away gives one shorter restart, which earns one weekly check',()=>{
  const scheduled=scheduleFor(plan,[],'2027-01-04')
  const w=scheduled.current.workout
  assert.equal(w.minutes,5)
  assert.equal(w.gentle,true)
  assert.equal(scheduled.next.workout.minutes,10)
  const partial=result(w,15000)
  const done=result(w)
  assert.equal(scheduleFor(plan,[partial],w.scheduled).completed,0)
  const logged=scheduleFor(plan,[partial,done,done],w.scheduled)
  assert.equal(logged.completed,1)
  assert.equal(logged.current.record.id,done.id)
  assert.equal(scheduleFor(plan,[done],'2027-01-06').current.workout.minutes,10)
  assert.equal(scheduleFor(plan,[done],'2027-01-11').completed,0)
})

test('valid unfinished work takes priority over changing the routine',()=>{
  const today='2027-01-04'
  const draft=w=>w.minutes===10 ? advance(w,startRun(w),2500) : null
  const {current}=scheduleFor(plan,[],today,draft)
  assert.equal(current.workout.minutes,10)
  assert.equal(current.draft.times[0],2500)
})

test('people who train once weekly keep their regular duration when on schedule',()=>{
  const once={...plan,preferences:{...initial,days:[0]},sessions:[plan.sessions[0]]}
  const first=result(scheduleFor(once,[],once.start).current.workout)
  assert.equal(scheduleFor(once,[first],'2027-01-04').current.workout.minutes,10)
  assert.equal(scheduleFor(once,[first],'2027-01-11').current.workout.minutes,5)
})

test('a rest day still has a next date if the coming week has been completed early',()=>{
  const once={...plan,preferences:{...initial,days:[0]},sessions:[plan.sessions[0]]}
  const today='2027-01-03'
  const next=scheduleFor(once,[],today).next
  const early={...result(next.workout),performed_on:today}
  assert.equal(scheduleFor(once,[early],today).next.workout.scheduled,'2027-01-11')
})
