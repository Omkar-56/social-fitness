import {buildPlan} from './planner.js'
import {validPreferences,localDate,weekDates} from '../../../shared/week.js'

export async function planRoute(req,res){
  const {preferences:p,start}=req.body || {}
  if(!validPreferences(p) || typeof start!=='string' || !/^\d{4}-\d{2}-\d{2}$/.test(start)
    || localDate(weekDates(start)[0])!==start){
    return res.status(400).json({error:'Choose a goal, one or more days, a time and available gear.'})
  }
  const {days,minutes,daily,gear,goal}=p
  try {
    const plan=await buildPlan({goal,days,minutes,daily,gear},start)
    res.set('Cache-Control','no-store').json(plan)
  } catch {
    res.status(503).json({error:'Please try building your week again.'})
  }
}
