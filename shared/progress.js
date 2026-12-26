import {stats} from './training.js'

export const badges=[
  {id:'first',name:'First move',label:'First workout',days:0},
  {id:'week',name:'In motion',label:'1 week',days:7},
  {id:'month',name:'In rhythm',label:'1 month',months:1},
  {id:'quarter',name:'On a roll',label:'3 months',months:3},
  {id:'half',name:'Going strong',label:'6 months',months:6},
  {id:'year',name:'Full circle',label:'1 year',months:12}
]
const difference=(end,start)=>(Date.parse(end)-Date.parse(start))/86400000

// Date-only UTC arithmetic avoids DST shifts. Jan 31 + one month is Feb 28/29.
export function milestone(start,{days,months}){
  const date=new Date(start)
  if(months){
    const day=date.getUTCDate()
    date.setUTCDate(1)
    date.setUTCMonth(date.getUTCMonth()+months+1,0)
    date.setUTCDate(Math.min(day,date.getUTCDate()))
  }else date.setUTCDate(date.getUTCDate()+days)
  return date.toISOString().slice(0,10)
}

export function progressFor(results,today){
  const dates=[...new Set(results.filter(r=>r.performed_on<=today && stats(r).full)
    .map(r=>r.performed_on))].sort()
  const earned={}
  let start,last,best=0
  for(const date of dates){
    if(!last||difference(date,last)>7)start=date
    last=date
    best=Math.max(best,difference(date,start))
    for(const badge of badges){
      if(!earned[badge.id] && date>=milestone(start,badge))earned[badge.id]=date
    }
  }
  const active=!!last && difference(today,last)<=7
  const current=active?difference(last,start):0
  const next=badges.find(b=>!earned[b.id])
  return {active,current,best,earned,next,days:dates.length,
    nextDate:active&&next?milestone(start,next):null,
    due:active?milestone(last,{days:7}):null}
}
