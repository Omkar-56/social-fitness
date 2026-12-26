import assert from 'node:assert/strict'
import {config} from '../backend/src/ai/gemini.js'
import {buildPlan} from '../backend/src/planning/planner.js'
import {rankCircuits} from '../backend/src/planning/gemini.js'
import {makeWorkout} from '../shared/training.js'
import {moves,minutesOn,validPlan} from '../shared/week.js'

const start='2026-12-07'
const profiles=[
  {goal:'strength',days:[0,2],minutes:10,gear:[]},
  {goal:'cardio',days:[0,2],minutes:10,gear:[]},
  {goal:'strength',days:[0,1,4],minutes:10,daily:{0:5,4:20},gear:['weights']}
]
const {key,model}=config()
console.log(key?'Checking Gemini '+model:'Missing GEMINI_API_KEY. Checking preset behaviour only.')
const plans=[],scores=[]
let failure
for(const p of profiles){
  const plan=await buildPlan(p,start,async(p,library)=>{
    if(failure)throw failure
    try{
      const ranking=await rankCircuits(p,library)
      scores.push(ranking)
      return ranking
    }catch(error){failure=error;throw error}
  })
  assert.ok(validPlan(plan))
  assert.deepEqual(plan.sessions.map(s=>s.day),p.days)
  const workouts=plan.sessions.map(s=>{
    const total=makeWorkout(plan,s).blocks.reduce((n,b)=>n+b.duration,0)/60000
    assert.equal(total,minutesOn(p,s.day))
    const equipment=s.moves.map(id=>moves[id][2]).filter(Boolean)
    assert.ok(equipment.every(item=>p.gear.includes(item)))
    return {day:s.day,minutes:total,title:s.title,equipment,light:s.light}
  })
  const baseline=await buildPlan(p,start,(_,list)=>list.map(()=>0))
  const different=JSON.stringify(plan.sessions)!==JSON.stringify(baseline.sessions)
  console.log(JSON.stringify({goal:p.goal,engine:plan.engine,reason:plan.fallback,differentFromPreset:different,workouts}))
  plans.push(plan)
}
assert.notDeepEqual(plans[0].sessions,plans[1].sessions)
assert.ok(plans[2].sessions[1].light)
assert.ok(plans[2].sessions[0].moves.some(id=>moves[id][2]==='weights'))
if(plans.some(p=>p.engine!=='gemini')){
  console.error('Live Gemini NOT verified. Check the configuration, network or quota and run npm run test:gemini again.')
  process.exitCode=1
}else if(JSON.stringify(scores[0])===JSON.stringify(scores[1])){
  console.error('Gemini responded, but the rankings did not vary with the goal.')
  process.exitCode=1
}else{
  console.log('Live Gemini returned different rankings for the two goals. The planner enforced the schedule, duration and equipment.')
}
