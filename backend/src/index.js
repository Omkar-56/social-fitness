import express from 'express'
import {installReminders} from './reminders/scheduler.js'
import { fileURLToPath } from 'node:url'
import {createApp} from './app.js'

const app=createApp(installReminders)
const port=Number(process.env.PORT || 3000)
if (process.argv.includes('--dev')) {
  const {createServer}=await import('vite')
  const vite=await createServer({server:{middlewareMode:true},appType:'spa'})
  app.use(vite.middlewares)
} else {
  app.use(express.static(fileURLToPath(new URL('../../dist/',import.meta.url))))
}
app.listen(port,'127.0.0.1',()=>console.log('Keep One at http://localhost:'+port))
