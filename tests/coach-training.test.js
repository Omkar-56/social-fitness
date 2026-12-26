import {test} from 'node:test'
import assert from 'node:assert/strict'
import {coach} from '../backend/src/coach/coach.js'
import {readTraining,sessionCard} from '../backend/src/coach/training.js'
import {coachContext} from '../shared/coachContext.js'
import {buildPlan} from '../backend/src/planning/planner.js'
import {scheduleFor} from '../shared/schedule.js'
import {makeWorkout,advance,startRun,summarize} from '../shared/training.js'
import {moves} from '../shared/week.js'

const preferences={goal:'strength',days:[0,2],minutes:15,gear:['band']}
const start='2026-12-07'
const plan=await buildPlan(preferences,start,(_,list)=>list.map(()=>0))
const workout=makeWorkout(plan,plan.sessions[0])
const result={...summarize(workout,advance(workout,startRun(workout),900000),new Date(start+'T12:00:00')),effort:'hard',user_id:'secret-id',title:'private title'}
const next=scheduleFor(plan,[result],start)
const training=coachContext(next,[result],start,true)
function simulated(answer,inspect=()=>{}){
  return {key:'fixture',request:async(_url,options)=>{
    inspect(JSON.parse(JSON.parse(options.body).input[0].text))
    return Response.json({status:'completed',steps:[{type:'model_output',content:[{type:'text',text:JSON.stringify(answer)}]}]})
  }}
}
test('Coach gets real exercises and bounded history without names, dates or account identifiers',async()=>{
  assert.ok(!JSON.stringify(training).includes(result.id))
  assert.equal(coachContext(next,[result],start,false).recent,undefined)
  const extra={...training,account:'secret-id',recent:Array(8).fill({...training.recent[0],email:'hidden@example.com'})}
  const reply=await coach({preferences,training:extra,message:'What did I do and what comes next?'},
    simulated({message:'Try rotating slowly.',demo:'rotate',timed:false},input=>{
      const t=input.training
      assert.equal(t.recent.length,3)
      assert.equal(t.recent[0].complete,true)
      assert.equal(t.recent[0].effort,'hard')
      assert.equal(t.recent[0].exercises.at(-1).name,moves.pull[0])
      assert.equal(t.next.inDays,2)
      assert.deepEqual(t.next.moves,plan.sessions[1].moves)
      assert.doesNotMatch(JSON.stringify(input),/secret-id|private title|hidden@example|2026-12/)
    }))
  assert.equal(reply.demo,'rotate')
  assert.equal(readTraining(extra,null),null)
  assert.equal(readTraining({...extra,recent:[{...extra.recent[0],effort:'extra'}]},preferences).recent.length,0)
})
test('a bad model total cannot override scheduled moves, intervals, gear or minutes',async()=>{
  const reply=await coach({preferences,training,message:'Give me one workout.'},simulated({
    message:'Do three minutes of warm-up, twelve minutes with weights and two minutes to cool down.',
    timed:true,minutes:20,alternative:['db','push','raise','hinge'],demo:'https://untrusted.invalid'
  }))
  assert.doesNotMatch(reply.message,/twelve/)
  assert.equal(reply.demo,undefined)
  assert.deepEqual(reply.workout,{minutes:15,warm:2,cool:1,main:12,work:40,rest:20,rounds:3,moves:training.next.moves})
})
test('all session cards reconcile interval arithmetic and keep a gentle return short',async()=>{
  for(const duration of [5,10,15,20]){
    const c=await sessionCard('Suggest a workout',{minutes:duration},{...preferences,minutes:duration},null)
    assert.equal(c.main*60,c.rounds*c.moves.length*(c.work+c.rest))
    assert.equal(c.warm+c.main+c.cool,duration)
  }
  const date='2026-12-21'
  const context=coachContext(scheduleFor(plan,[],date),[],date,false)
  const c=await sessionCard('Give me a 20 minute workout',{alternative:['wall','pull','wide']},preferences,readTraining(context,preferences))
  assert.equal(c.minutes,5)
  assert.deepEqual(c.moves,['walk','circle','toe'])
  assert.equal(await sessionCard('I have 3 minutes',{},preferences,null),null)
})
