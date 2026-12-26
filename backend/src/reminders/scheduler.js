import {existsSync,mkdirSync,readFileSync,renameSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {generateVAPIDKeys,sendNotification} from 'web-push'

// Only Web Push provider URLs can receive outbound requests.
function subscription(value){
  const {endpoint,keys}=value||{}
  if(typeof endpoint!=='string'||endpoint.length>1500) return
  let url
  try {url=new URL(endpoint)} catch {return}
  const host=url.hostname
  const trusted=['fcm.googleapis.com','updates.push.services.mozilla.com','web.push.apple.com']
    .includes(host) || ['.notify.windows.com','.notify.microsoft.com','.push.apple.com']
    .some(suffix=>host.endsWith(suffix))
  if(!trusted || url.protocol!=='https:' || url.port || url.username || url.password || url.hash || url.pathname==='/')return
  if(typeof keys?.auth!=='string'||typeof keys.p256dh!=='string'||
    !/^[\w-]{22}$/.test(keys.auth)||!/^[\w-]{87}$/.test(keys.p256dh))return
  return {endpoint:url.href,keys:{auth:keys.auth,p256dh:keys.p256dh}}
}

const validToken=token=>typeof token==='string' && /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(token)

export function preference(input){
  const {token,optIn,days,time,zone}=input||{}
  const push=subscription(input?.subscription)
  if(optIn!==true || !validToken(token) || !push
    || !Array.isArray(days) || days.length<1 || days.length>7
    || !days.every(day=>Number.isInteger(day)&&day>=0&&day<=6)
    || typeof time!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)
    || typeof zone!=='string'||zone.length>64)return
  try {new Intl.DateTimeFormat('en',{timeZone:zone})}catch{return}
  return {token,days:[...new Set(days)],time,zone,subscription:push}
}

export function dueDate(record,now){
  const parts=new Intl.DateTimeFormat('en-GB',{timeZone:record.zone,hourCycle:'h23',
    hour:'2-digit',minute:'2-digit',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now)
  const {year,month,day,hour,minute}=Object.fromEntries(parts.map(x=>[x.type,x.value]))
  const date=[year,month,day].join('-')
  if(record.lastSent!==date && record.time===hour+':'+minute &&
    record.days.includes(new Date(date).getUTCDay()))return date
}

// Single-process local app. No names, workout data or account IDs leave the browser here.
export function createScheduler(directory,send=sendNotification){
  mkdirSync(directory,{recursive:true,mode:0o700})
  const file=join(directory,'reminders.json')
  const saved=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):null
  const keys=saved?.keys||generateVAPIDKeys()
  const records=new Map((saved?.records||[]).map(row=>[row.token,row]))
  function persist(){
    writeFileSync(file+'.tmp',JSON.stringify({keys,records:[...records.values()]}),{mode:0o600})
    renameSync(file+'.tmp',file)
  }
  if(!saved)persist()
  function update(input){
    const entry=preference(input)
    if(!entry)return false
    const existing=records.get(entry.token)
    if(existing && existing.subscription.endpoint!==entry.subscription.endpoint)return false
    for(const record of records.values()){
      if(record.subscription.endpoint===entry.subscription.endpoint && record.token!==entry.token)return false
    }
    if(!existing && records.size>=500)return false
    records.set(entry.token,{...entry,lastSent:existing?.lastSent})
    persist()
    return true
  }
  function remove(token){
    if(!validToken(token))return false
    if(records.delete(token))persist()
    return true
  }
  async function tick(now=new Date()){
    const jobs=[]
    for(const row of records.values()){
      const date=dueDate(row,now)
      if(!date)continue
      // Reserve before delivery so clock changes and overlapping ticks cannot double-send.
      row.lastSent=date
      persist()
      const options={TTL:300,timeout:10000,vapidDetails:{
        subject:'https://github.com/Omkar-56/social-fitness',...keys
      }}
      jobs.push(send(row.subscription,JSON.stringify({date}),options).catch(e=>{
        if([404,410].includes(e.statusCode) && records.get(row.token)===row)remove(row.token)
      }))
    }
    await Promise.all(jobs)
  }
  return {publicKey:keys.publicKey,update,remove,tick}
}

export function installReminders(app){
  const scheduler=createScheduler(fileURLToPath(new URL('../../../.keepone/',import.meta.url)))
  app.get('/api/reminders/key',(_req,res)=>res.set('Cache-Control','no-store').json({key:scheduler.publicKey}))
  app.post('/api/reminders',(req,res)=>{
    if(!req.is('application/json') || req.get('Sec-Fetch-Site')==='cross-site')return res.sendStatus(403)
    const ok=req.body?.optIn===false?scheduler.remove(req.body.token):scheduler.update(req.body)
    res.sendStatus(ok?204:400)
  })
  setInterval(()=>scheduler.tick().catch(()=>console.warn('Check reminder storage.')),15000).unref()
}
