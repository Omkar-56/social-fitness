import {supabase} from '../../lib/supabase'
import {validPlan} from '../../../../shared/week'

export async function getPlan(user){
  const {data,error}=await supabase.from('weekly_plans').select('plan').eq('user_id',user.id).maybeSingle()
  if(error) throw error
  if(data && !validPlan(data.plan)) throw Error('Unsupported plan')
  return data?.plan
}
export async function storePlan(user,plan){
  const {error}=await supabase.from('weekly_plans').upsert({user_id:user.id,plan}).select('user_id').single()
  if(error) throw error
}



export async function requestPlan(preferences,start,signal){
  const response=await fetch('/api/plan',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({preferences,start}),
    signal:AbortSignal.any([signal,AbortSignal.timeout(20000)])})
  if(!response.ok)throw Error('Could not build a plan')
  const plan=await response.json()
  if(!validPlan(plan))throw Error('Invalid plan')
  return plan
}
