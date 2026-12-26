import {minutesOn} from '../../../shared/week.js'

// Send only the planning inputs. One request ranks the library for the whole week.
export async function rankCircuits(p,library,{key=process.env.GEMINI_API_KEY,model=process.env.GEMINI_MODEL||'gemini-3.5-flash-lite',request=fetch}={}){
  if(!key)throw Error('Gemini needs a server key')
  const choices={goal:p.goal,gear:p.gear,minutes:p.days.map(day=>minutesOn(p,day))}
  const input=[
    'Rank each beginner circuit for this weekly plan. Return one score from 0 to 1 per circuit in its original order.',
    'Prefer the goal and gear requested, low complexity on shorter days and variety for repeat workouts.',
    JSON.stringify(choices), ...library.map((text,i)=>i+'. '+text)
  ].join('\n')
  const schema={type:'object',properties:{scores:{type:'array',items:{type:'number'},minItems:library.length,maxItems:library.length}},required:['scores']}
  const response=await request('https://generativelanguage.googleapis.com/v1beta/interactions',{
    method:'POST',signal:AbortSignal.timeout(12000),
    headers:{'Content-Type':'application/json','x-goog-api-key':key,'Api-Revision':'2026-05-20'},
    body:JSON.stringify({model,input,store:false,response_format:{type:'text',mime_type:'application/json',schema}})
  })
  if(!response.ok)throw Error('Gemini unavailable')
  const data=await response.json()
  const answer=data.steps?.findLast(step=>step.type==='model_output')?.content?.find(part=>part.type==='text')
  if(data.status!=='completed'||!answer)throw Error('Incomplete Gemini response')
  return JSON.parse(answer.text).scores
}
