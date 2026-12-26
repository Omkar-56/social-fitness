import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {createScheduler,dueDate,preference} from '../backend/src/reminders/scheduler.js'

const endpoint='https://fcm.googleapis.com/fcm/send/test'
const sample={token:crypto.randomUUID(),optIn:true,days:[1,3],zone:'Asia/Kolkata',time:'07:30',
  subscription:{endpoint,keys:{auth:'a'.repeat(22),p256dh:'b'.repeat(87)}}}
function tempDirectory(t){
  const path=mkdtempSync(join(tmpdir(),'keep-one-test-'))
  t.after(()=>rmSync(path,{recursive:true,force:true}))
  return path
}

test('requires affirmative consent, a real timezone, days, time and a supported push provider',()=>{
  assert.ok(preference(sample))
  for(const bad of [{optIn:false},{optIn:null},{token:'test'},{zone:'here'},{time:'24:00'},{days:[]},{days:[7]},
    {subscription:{...sample.subscription,endpoint:'https://example.org/send'}}]){
    assert.equal(preference({...sample,...bad}),undefined)
  }
})

test('uses the local weekday across midnight and handles skipped and repeated DST hours',()=>{
  const local={...sample,time:'00:20'}
  assert.equal(dueDate(local,new Date('2027-01-03T18:50Z')),'2027-01-04')
  const ny={...sample,days:[0],zone:'America/New_York',time:'01:30'}
  assert.equal(dueDate(ny,new Date('2026-11-01T05:30Z')),'2026-11-01')
  assert.equal(dueDate({...ny,lastSent:'2026-11-01'},new Date('2026-11-01T06:30Z')),undefined)
  assert.equal(dueDate({...ny,time:'02:30'},new Date('2026-03-08T07:30Z')),undefined)
})

test('only one notification at the chosen time, even after restart, and opt-out persists',async t=>{
  const path=tempDirectory(t)
  const sent=[]
  const send=async(sub,data)=>sent.push([sub.endpoint,JSON.parse(data).date])
  const first=createScheduler(path,send)
  const monday=new Date('2027-01-04T02:00Z')
  await first.tick(monday)
  assert.equal(sent.length,0)
  assert.ok(first.update(sample))
  await first.tick(new Date('2027-01-04T01:59Z'))
  await first.tick(new Date('2027-01-05T02:00Z'))
  assert.equal(sent.length,0)
  await Promise.all([first.tick(monday),first.tick(monday)])
  const next=createScheduler(path,send)
  assert.equal(next.publicKey,first.publicKey)
  await next.tick(monday)
  assert.ok(next.update({...sample,time:'09:30'}))
  await next.tick(new Date('2027-01-04T04:00Z'))
  await next.tick(new Date('2027-01-06T04:00Z'))
  assert.deepEqual(sent,[[endpoint,'2027-01-04'],[endpoint,'2027-01-06']])
  assert.ok(next.remove(sample.token))
  await createScheduler(path,send).tick(new Date('2027-01-11T04:00Z'))
  assert.equal(sent.length,2)
})

test('removes an expired subscription',async t=>{
  let attempts=0
  const scheduler=createScheduler(tempDirectory(t),async()=>{
    attempts++
    throw Object.assign(new Error('Gone'),{statusCode:410})
  })
  scheduler.update(sample)
  await scheduler.tick(new Date('2027-01-04T02:00Z'))
  await scheduler.tick(new Date('2027-01-06T02:00Z'))
  assert.equal(attempts,1)
})
