import express from 'express'
import {availability,coachRoute} from './coach/route.js'
import {planRoute} from './planning/route.js'

export function createApp(installReminders){
  const app=express()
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
  installReminders?.(app)
  // A malformed body can contain chat text or a photo. Do not log or echo it.
  app.use('/api',(error,_req,res,_next)=>{
    if(error.type==='entity.too.large')return res.status(413).json({error:'too_large'})
    res.status(error.status===400?400:500).json({error:'invalid_request'})
  })
  app.use('/api', (_req,res)=>res.sendStatus(404))
  return app
}
