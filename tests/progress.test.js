import {test} from 'node:test'
import assert from 'node:assert/strict'
import {progressFor,milestone} from '../shared/progress.js'

const done=performed_on=>({performed_on,planned_seconds:300,exercises:[{sets:1},{sets:1},{sets:1}]})
test('the streak uses actual training days, ignores repeats and partial attempts, and keeps badges',()=>{
  const list=[done('2027-01-08'),done('2027-01-01'),done('2027-01-01'),
    {...done('2027-01-14'),exercises:[{sets:0}]},done('2027-02-01')]
  const active=progressFor(list,'2027-01-15')
  assert.equal(active.active,true)
  assert.equal(active.current,7)
  assert.equal(active.days,2)
  assert.equal(active.due,'2027-01-15')
  assert.deepEqual(active.earned,{first:'2027-01-01',week:'2027-01-08'})
  const away=progressFor(list,'2027-01-16')
  assert.equal(away.active,false)
  assert.equal(away.current,0)
  assert.deepEqual(away.earned,active.earned)
  const back=progressFor(list,'2027-02-01')
  assert.equal(back.best,7)
  assert.equal(back.current,0)
  assert.equal(back.next.id,'month')
})
test('calendar month milestones respect shorter months and leap years',()=>{
  assert.equal(milestone('2028-01-31',{months:1}),'2028-02-29')
  assert.equal(milestone('2028-02-29',{months:12}),'2029-02-28')
  const dates=['2027-01-31','2027-02-07','2027-02-14','2027-02-21','2027-02-28'].map(done)
  assert.equal(progressFor(dates,'2027-02-27').earned.month,undefined)
  assert.equal(progressFor(dates,'2027-02-28').earned.month,'2027-02-28')
})
test('all six badges survive a long break and more than 100 workout records',()=>{
  const days=Array.from({length:366},(_,days)=>done(milestone('2026-01-01',{days})))
  const {best,earned,active}=progressFor(days,'2027-06-10')
  assert.equal(active,false)
  assert.equal(best,365)
  assert.equal(Object.keys(earned).length,6)
  assert.equal(earned.year,'2027-01-01')
})
