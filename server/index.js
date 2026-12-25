import express from 'express'
import {installReminders} from './reminders.js'
import { fileURLToPath } from 'node:url'
import { buildPlan, warmup } from './planner.js'
import { validPreferences, localDate, weekDates } from '../shared/week.js'

const app=express()
const port=Number(process.env.PORT || 3000)
app.disable('x-powered-by')
app.use(express.json({limit:'3kb'}))
app.post('/api/plan', async(req,res)=>{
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
})
installReminders(app)
app.use('/api', (_req,res)=>res.sendStatus(404))
if (process.argv.includes('--dev')) {
  const {createServer}=await import('vite')
  const vite=await createServer({server:{middlewareMode:true},appType:'spa'})
  app.use(vite.middlewares)
} else {
  app.use(express.static(fileURLToPath(new URL('../dist/',import.meta.url))))
}
app.listen(port,'127.0.0.1',()=>console.log('Keep One at http://localhost:'+port))
warmup().then(()=>console.log('MiniLM ready')).catch(e=>console.warn('Model unavailable. Preset mode:',e.message))
