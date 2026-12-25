import {test} from 'node:test'
import assert from 'node:assert/strict'
import {makeWorkout, advance, skip, startRun, validRun, stats, summarize, matches, validResult} from '../shared/training.js'
import {format} from '../shared/week.js'

const session=(minutes=5)=> makeWorkout(
  {start:'2026-12-30',preferences:{minutes}},
  {day:2,title:'Morning reset',moves:['march','reach','toe','rotate'].slice(0,format[minutes].count)}
)

for(const minutes of [5,10,15,20])test(minutes+' minutes equals the promised warm-up, main rounds, rests and cooldown',()=>{
  const w=session(minutes)
  const {warm,cool,count,rounds}=format[minutes]
  const sum=w.blocks.reduce((ms,b)=>ms+b.duration,0)
  assert.equal(sum,minutes*60000)
  assert.equal(w.blocks[0].duration,warm*60000)
  assert.equal(w.blocks.at(-1).duration,cool*60000)
  assert.equal(w.scheduled,'2027-01-01')
  const run=startRun(w)
  assert.ok(validRun(w,run))
  const done=advance(w,run,sum+100000)
  assert.equal(done.index,w.blocks.length)
  const result=summarize(w,done)
  assert.ok(validResult(result))
  assert.ok(matches(result,w))
  assert.deepEqual(stats(result),{full:true,completed:count*rounds,total:count*rounds,rounds})
  assert.equal(result.elapsed_seconds,minutes*60)
  assert.equal(result.active_seconds,minutes*60-count*rounds*20)
})
test('delayed ticks preserve leftover time and a skipped interval gets no set credit',()=>{
  const w=session()
  let run=advance(w,startRun(w),134515)
  assert.equal(run.index,3)
  assert.equal(run.times[3],14515)
  run=skip(w,run)
  assert.equal(run.index,5)
  assert.ok(validRun(w,run))
  const p=summarize(w,advance(w,run,300000))
  assert.equal(p.elapsed_seconds,254)
  assert.equal(p.active_seconds,214)
  assert.deepEqual(p.exercises[1],{move:'reach',seconds:14,sets:0})
  assert.equal(stats(p).completed,2)
  assert.equal(stats(p).full,false)
})
test('results for changed moves, invalid records and empty runs never appear as completed',()=>{
  const w=session()
  assert.equal(validResult(summarize(w,startRun(w))),false)
  const r=summarize(w,advance(w,startRun(w),61000))
  assert.ok(validResult(r))
  assert.equal(stats(r).completed,0)
  assert.equal(matches(r,session(10)),false)
  assert.equal(matches({...r,scheduled_on:'2026-03-14'},w),false)
  assert.equal(validResult({...r,exercises:[null,null,null]}),false)
  assert.equal(validRun(w,{...startRun(w),index:-1}),false)
})
