import { embed } from './model.js'
import { goals, equipment, moves, format, validPreferences, validPlan, minutesOn } from '../shared/week.js'

// The model selects from short, curated circuits. It cannot invent exercises or
// override a time, recovery or equipment constraint.
const circuits = [
  ['Everyday movement','habit','march reach sit steps','An easy repeatable routine for getting started, a little of everything.'],
  ['Full-body basics','habit','hinge open heels squeeze','A balanced mix for beginners who want a consistent exercise habit.'],
  ['Morning reset','habit','walk bend toe circle','Quick movement break for your daily routine.'],
  ['Simple steps','habit','toe steps squeeze hinge','A short five minute standing bodyweight habit to start exercising.'],
  ['Strength foundations','strength','sit push raise squeeze','Build strength with controlled movements for legs, arms and chest.'],
  ['Legs & balance','strength','hinge raise sit curl','Strengthen the lower body with slow bodyweight exercises.'],
  ['Upper body basics','strength','push squeeze hinge open','Train upper body strength, shoulder control and posture.'],
  ['Steady strength','strength','hinge sit squeeze push','Build a ten minute full body strength routine with light dumbbells or bands.'],
  ['Low-impact cardio','cardio','march box steps heels','Build stamina with rhythmic aerobic movement and no jumping.'],
  ['Walk & move','cardio','walk curl toe box','Improve endurance with a gentle walking workout.'],
  ['Step rhythm','cardio','steps heels march curl','A low impact cardio session to build energy at a steady pace.'],
  ['Cardio sampler','cardio','curl walk heels steps','Five minutes to get moving with low impact, no equipment aerobic steps.'],
  ['Easy mobility','mobility','circle bend turn reach','Gentle stretching and mobility for easier movement after sitting.'],
  ['Stretch & unwind','mobility','reach open bend toe','Ease into flexibility with slow full body stretches.'],
  ['Shoulder reset','mobility','squeeze circle open turn','Gentle mobility for the upper back, shoulders and chest.'],
  ['Gentle flow','mobility','circle turn reach bend','Use an exercise mat and take your time with mobility exercises and gentle stretches.']
].map(([title,focus,ids,text])=>({title,focus,ids:ids.split(' '),text}))

const descriptions=circuits.map(c=>c.title+'. '+c.text+' '+c.ids.map(id=>moves[id][0]).join(', '))
let embeddings
export function warmup() {
  embeddings ??= embed(descriptions).catch(e=>{embeddings=null;throw e})
  return embeddings
}

async function similarity(p) {
  const equipmentText = p.gear.length ? p.gear.map(id=>equipment[id]).join(', ') : 'bodyweight only'
  const request = 'I am a beginner. '+goals[p.goal].join('. ')+' I can train '+p.days.length+
    ' days for '+p.minutes+' minutes, '+equipmentText+'.'
  const library=await warmup()
  const [q]=await embed([request])
  // Normalized embeddings make dot products cosine similarities.
  return library.map(v=>v.reduce((sum,n,i)=>sum+n*q[i],0))
}

export async function buildPlan(preferences,start,rank=similarity) {
  if (!validPreferences(preferences)) throw new TypeError('Invalid selections')
  const p=preferences
  let engine='minilm'
  const rankings=new Map()
  const used=new Set()
  const sessions=[]
  const kitMoves={weights:['db','carry'],band:['pull','rotate'],mat:['bridge','cat']}
  let gearIndex=0
  for (const [i,day] of p.days.entries()) {
    const minutes=minutesOn(p,day)
    if(!rankings.has(minutes)){
      try {
        const scores=await rank({...p,minutes},descriptions)
        if(scores.length!==circuits.length || !scores.every(Number.isFinite))throw Error('Bad ranking')
        rankings.set(minutes,scores)
      } catch {
        engine='preset'
        rankings.set(minutes,circuits.map(()=>0))
      }
    }
    const scores=rankings.get(minutes)
    // Avoid back-to-back strength circuits. Consecutive days alternate with a lighter day.
    const light=day===p.days[i-1]+1 && !sessions.at(-1)?.light
    const focus=light ? 'mobility' : p.goal
    const candidates=circuits.map((c,index)=>({...c, score:scores[index]
       - (used.has(c.title) ? .58 : 0) - (c.title===sessions.at(-1)?.title ? 2 : 0)}))
      .filter(c=>c.focus===focus)
    const best=candidates.sort((a,b)=>b.score-a.score)[0]
    used.add(best.title)
    const ids=best.ids.slice(0,format[minutes].count)
    const eligible=p.gear.filter(id=>best.focus!=='mobility' || id==='mat')
    if(eligible.length) {
      const gear=eligible[gearIndex % eligible.length]
      const variant=Math.floor(gearIndex/eligible.length)%2
      ids[ids.length-1]=gear==='mat' && best.focus==='mobility' ? 'cat' : kitMoves[gear][variant]
      gearIndex++
    }
    sessions.push({day,title:best.title,moves:ids,light})
  }
  const result={preferences,start,sessions,engine}
  if(!validPlan(result)) throw new TypeError('Plan failed validation')
  return result
}
