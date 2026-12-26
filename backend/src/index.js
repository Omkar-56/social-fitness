import express from 'express'
import {installReminders} from './reminders/scheduler.js'
import { fileURLToPath } from 'node:url'
import {planRoute} from './planning/route.js'

const app=express()
const port=Number(process.env.PORT || 3000)
app.disable('x-powered-by')
app.use(express.json({limit:'3kb'}))
app.post('/api/plan',planRoute)
installReminders(app)
app.use('/api', (_req,res)=>res.sendStatus(404))
if (process.argv.includes('--dev')) {
  const {createServer}=await import('vite')
  const vite=await createServer({server:{middlewareMode:true},appType:'spa'})
  app.use(vite.middlewares)
} else {
  app.use(express.static(fileURLToPath(new URL('../../dist/',import.meta.url))))
}
app.listen(port,'127.0.0.1',()=>console.log('Keep One at http://localhost:'+port))
