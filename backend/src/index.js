import express from 'express'
import {installReminders} from './reminders/scheduler.js'
import { fileURLToPath } from 'node:url'
import {availability,coachRoute} from './coach/route.js'
import {planRoute} from './planning/route.js'

const app=express()
const port=Number(process.env.PORT || 3000)
app.disable('x-powered-by')
app.get('/api/coach/status',availability)
app.use(['/api/coach','/api/plan'],(req,res,next)=>{
  if(req.method!=='POST'||!req.is('application/json')||req.get('Sec-Fetch-Site')==='cross-site')
    return res.status(403).json({error:'invalid_request'})
  next()
})
app.post('/api/coach',express.json({limit:'290kb'}),coachRoute)
app.use(express.json({limit:'3kb'}))
app.post('/api/plan',planRoute)
installReminders(app)
// A malformed body can contain chat text or a photo. Do not log or echo it.
app.use('/api',(error,_req,res,_next)=>{
  if(error.type==='entity.too.large')return res.status(413).json({error:'too_large'})
  res.status(error.status===400?400:500).json({error:'invalid_request'})
})
app.use('/api', (_req,res)=>res.sendStatus(404))
if (process.argv.includes('--dev')) {
  const {createServer}=await import('vite')
  const vite=await createServer({server:{middlewareMode:true},appType:'spa'})
  app.use(vite.middlewares)
} else {
  app.use(express.static(fileURLToPath(new URL('../../dist/',import.meta.url))))
}
app.listen(port,'127.0.0.1',()=>console.log('Keep One at http://localhost:'+port))
