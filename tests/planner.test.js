import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildPlan } from '../server/planner.js'
import { validPlan,validPreferences,goals,initial,weekDates,localDate,moves,format,why,weekTotal } from '../shared/week.js'
import {makeWorkout} from '../shared/training.js'

const start='2026-12-30'

test('daily totals include every block, with a shared default for older plans',async()=>{
  const p={...initial,daily:{0:5,4:20}}
  const plan=await buildPlan(p,start,(_,library)=>library.map(()=>0))
  assert.ok(validPlan(plan))
  assert.equal(weekTotal(p),35)
  assert.equal(weekTotal(initial),30)
  assert.deepEqual(plan.sessions.map(s=>makeWorkout(plan,s).blocks.reduce((ms,b)=>ms+b.duration,0)/60000),[5,10,20])
  assert.deepEqual(plan.sessions.map(s=>s.moves.length),[3,4,4])
  for(const daily of [null,[],{1:-10},{0:30},{7:5},{3:'10'}]) assert.equal(validPreferences({...p,daily}),false)
})

test('the offline model selects a goal-specific circuit with no unavailable equipment',async()=>{
  const titles=new Set()
  for(const goal of Object.keys(goals)){
    const p=await buildPlan({...initial,goal,days:[6]},start)
    assert.equal(p.engine,'minilm')
    assert.deepEqual(p.sessions.map(s=>s.day),[6])
    assert.equal(validPlan(p),true)
    titles.add(p.sessions[0].title)
  }
  assert.equal(titles.size,4)
})

test('a different AI ranking changes the plan, never the allowed days',async()=>{
  const p=await buildPlan(initial,start,(_,library)=>library.map((_,i)=>i===1?1:0))
  assert.equal(p.sessions[0].title,'Full-body basics')
  assert.deepEqual(p.sessions.map(day=>day.day),initial.days)
})

test('all 127 non-empty schedules, all session lengths and all gear subsets respect constraints',async()=>{
  for(let mask=1;mask<128;mask++){
    const days=Array.from({length:7},(_,i)=>i).filter(i=>mask & (1<<i))
    for(let g=0;g<8;g++){
      const gear=['weights','band','mat'].filter((_,i)=>g & (1<<i))
      for(const [time,f] of Object.entries(format)){
        const minutes=Number(time)
        const p=await buildPlan({...initial,goal:'strength',gear,days,minutes},start,(_,library)=>library.map(()=>0))
        assert.ok(validPlan(p))
        assert.deepEqual(p.sessions.map(s=>s.day),days)
        for(const [i,s] of p.sessions.entries()){
          assert.equal(f.warm+f.cool+s.moves.length*f.rounds,minutes)
          assert.ok(s.moves.every(id=>!moves[id][2] || gear.includes(moves[id][2])))
          if(days[i]-days[i-1]===1) assert.ok(s.light || p.sessions[i-1].light)
        }
      }
    }
  }
})

test('a model failure is labelled and the preset week is still usable',async()=>{
  const p=await buildPlan(initial,start,()=>{throw new Error('offline')})
  assert.equal(p.engine,'preset')
  assert.ok(validPlan(p))
  assert.match(why(p),/without equipment/)
})
test('bad inputs are rejected and dates can cross December',()=>{
  for(const change of [{goal:'unknown'},{days:[]},{days:[1,1]},{days:[7]},{days:[2,1]},{days:[1.1]},{minutes:200},{gear:['gym']}])
    assert.equal(validPreferences({...initial,...change}),false)
  assert.equal(localDate(weekDates(start)[6]),'2027-01-05')
})
