import { test } from 'node:test'
import assert from 'node:assert/strict'
import {rankCircuits} from '../backend/src/planning/gemini.js'
import { buildPlan } from '../backend/src/planning/planner.js'
import { validPlan,validPreferences,goals,initial,weekDates,localDate,moves,format,why,weekTotal } from '../shared/week.js'
import {makeWorkout} from '../shared/training.js'
import {demos} from '../shared/demos.js'

test('every exercise and both bookends link to an approved instructional source',()=>{
  for(const id of [...Object.keys(moves),'warm','cool']){
    const url=new URL(demos[id].url)
    assert.equal(url.protocol,'https:')
    assert.ok(['www.youtube.com','www.nhs.uk','www.torbayandsouthdevon.nhs.uk',
      'www.hingehealth.com','www.mayoclinic.org','sworkit.com'].includes(url.hostname))
    if(url.hostname==='www.youtube.com')assert.match(url.searchParams.get('v'),/^[\w-]{11}$/)
  }
})

const start='2026-12-30'

test('all 24 circuits can lead a week with their own moves and no early repeats',async()=>{
  const seen=new Set(),included=new Set()
  for(const focus of Object.keys(goals)){
    for(let i=0;i<24;i++){
      const p={...initial,goal:focus,days:[0,2,4,6]}
      const plan=await buildPlan(p,start,(_,list)=>list.map((_,index)=>index===i?1:0))
      const first=plan.sessions[0]
      seen.add(first.title)
      first.moves.forEach(id=>included.add(id))
      assert.equal(new Set(plan.sessions.map(s=>s.title)).size,4)
    }
  }
  assert.equal(seen.size,24)
  assert.deepEqual([...included].sort(),Object.keys(moves).filter(id=>!moves[id][2]).sort())
})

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

test('Gemini ranks a whole week in one structured request without account data',async()=>{
  const titles=new Set()
  for(const goal of Object.keys(goals)){
    let calls=0
    const request=async(url,options)=>{
      calls++
      const body=JSON.parse(options.body)
      assert.equal(body.store,false)
      assert.equal(options.headers['x-goog-api-key'],'fixture')
      assert.match(body.input,/minutes/)
      assert.ok(!body.input.includes(start))
      const scores=Array(body.response_format.schema.properties.scores.minItems).fill(.25)
      return Response.json({status:'completed',steps:[{type:'model_output',content:[{type:'text',text:JSON.stringify({scores})}]}]})
    }
    const p=await buildPlan({...initial,goal,days:[6]},start,(p,lib)=>rankCircuits(p,lib,{key:'fixture',request}))
    assert.equal(calls,1)
    assert.equal(p.engine,'gemini')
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

test('invalid model output falls back to a checked week',async()=>{
  for(const score of [NaN,2,'1',null]){
    const plan=await buildPlan(initial,start,(_,library)=>library.map(()=>score))
    assert.equal(plan.engine,'preset')
    assert.ok(validPlan(plan))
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
