import {format, moves, localDate, weekDates, minutesOn} from './week.js'

export function clock(seconds) {
  return [Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':')
}

export function makeWorkout(plan,session) {
  const minutes=minutesOn(plan.preferences,session.day)
  const {rounds,warm,cool}=format[minutes]
  const scheduled=localDate(weekDates(plan.start)[session.day])
  const blocks=[{
    phase:'warm',name:'Warm up',duration:warm*60000,
    cue:'Walk slowly in place and gently roll your shoulders.'
  }]
  for(let round=1;round<=rounds;round++){
    session.moves.forEach((id,i)=>{
      const [name,cue]=moves[id]
      blocks.push({phase:'move',name,cue,id,round,number:i+1,duration:40000})
      blocks.push({phase:'rest',name:'Rest',round,duration:20000,
        cue:'Relax your shoulders and take a few easy breaths.'})
    })
  }
  blocks.push({phase:'cool',name:'Cool down',duration:cool*60000,
    cue:'Slow your steps and let your breathing settle.'})
  return {blocks,minutes,scheduled,session,rounds}
}

export function startRun(workout) {
  return {id:crypto.randomUUID(),index:0,times:workout.blocks.map(()=>0)}
}

export function validRun(workout,run) {
  return typeof run?.id==='string' && Number.isInteger(run.index) && run.index>=0
    && run.index<workout.blocks.length && Array.isArray(run.times)
    && run.times.length===workout.blocks.length && run.times.every((ms,i)=>
      Number.isFinite(ms) && ms>=0 && ms<=workout.blocks[i].duration
      && (i!==run.index || ms<workout.blocks[i].duration) && (i<=run.index || ms===0))
}

// Carry any overrun to the next block so timer drift never extends a workout.
export function advance({blocks},run,delta) {
  const times=run.times.slice()
  let index=run.index
  while(delta>0 && index<blocks.length){
    const step=Math.min(delta,blocks[index].duration-times[index])
    times[index]+=step
    delta-=step
    if(times[index]>=blocks[index].duration)index++
  }
  return {...run,index,times}
}

export function skip({blocks},run) {
  // A skipped exercise doesn't require a recovery break.
  const count=blocks[run.index].phase==='move'?2:1
  return {...run,index:Math.min(blocks.length,run.index+count)}
}

export function summarize(workout,run,now=new Date()) {
  const {blocks,session,minutes,scheduled}=workout
  const exercises=session.moves.map(move=>{
    let total=0,sets=0
    blocks.forEach((block,i)=>{
      if(block.id!==move)return
      total+=run.times[i]
      if(run.times[i]===block.duration)sets++
    })
    return {move,sets,seconds:Math.floor(total/1000)}
  })
  const seconds=includeRest=>Math.floor(run.times.reduce((total,ms,i)=>
    total+(!includeRest && blocks[i].phase==='rest'?0:ms),0)/1000)
  return {
    id:run.id,finished_at:now.toISOString(),performed_on:localDate(now),
    scheduled_on:scheduled,title:session.title,planned_seconds:minutes*60,
    active_seconds:seconds(false),elapsed_seconds:seconds(true),exercises,effort:null
  }
}

export function stats(result) {
  const rounds=format[result.planned_seconds/60].rounds
  const completed=result.exercises.reduce((sum,e)=>sum+e.sets,0)
  const total=rounds*result.exercises.length
  return {rounds,completed,total,full:completed===total}
}

export function validResult(r) {
  const spec=format[r?.planned_seconds/60]
  const day=s=>typeof s==='string' && /^\d{4}-\d\d-\d\d$/.test(s)
  return !!spec && typeof r.id==='string' && typeof r.title==='string'
    && day(r.scheduled_on) && day(r.performed_on) && typeof r.finished_at==='string'
    && Number.isFinite(Date.parse(r.finished_at)) && Number.isInteger(r.elapsed_seconds)
    && Number.isInteger(r.active_seconds) && r.active_seconds>=1
    && r.elapsed_seconds>=r.active_seconds && r.elapsed_seconds<=r.planned_seconds
    && [null,'easy','right','hard'].includes(r.effort)
    && Array.isArray(r.exercises) && r.exercises.length===spec.count
    && r.exercises.every(e=>typeof e?.move==='string' && Object.hasOwn(moves,e.move)
      && Number.isInteger(e.sets) && e.sets>=0 && e.sets<=spec.rounds
      && Number.isInteger(e.seconds) && e.seconds>=e.sets*40 && e.seconds<=spec.rounds*40)
}

export function matches(result,workout) {
  return result.scheduled_on===workout.scheduled && result.planned_seconds===workout.minutes*60
    && result.exercises.map(e=>e.move).join(',')===workout.session.moves.join(',')
}
