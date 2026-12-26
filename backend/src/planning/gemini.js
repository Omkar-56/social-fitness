import {generate} from '../ai/gemini.js'
import {minutesOn} from '../../../shared/week.js'

// Send only the planning inputs. One request ranks the library for the whole week.
export async function rankCircuits(p,library,options){
  const choices={goal:p.goal,gear:p.gear,dayOffsets:p.days,minutes:p.days.map(day=>minutesOn(p,day))}
  const input=[
    'Rank each beginner circuit for this weekly plan. Return one score from 0 to 1 per circuit in its original order.',
    'Prefer the goal and gear requested, low complexity on shorter days and variety for repeat workouts.',
    'dayOffsets are relative to the start of the week. Account for short breaks on consecutive days.',
    'Give each option a distinct score when possible. A score of 1 means best fit.',
    JSON.stringify(choices), ...library.map((text,i)=>i+'. '+text)
  ].join('\n')
  const schema={type:'object',properties:{scores:{type:'array',items:{type:'number'},minItems:library.length,maxItems:library.length}},required:['scores']}
  const result=await generate({input,schema},options)
  return result.scores
}
