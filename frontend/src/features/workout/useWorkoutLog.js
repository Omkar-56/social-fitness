import {useEffect, useRef, useState} from 'react'
import {supabase} from '../account/Account.jsx'
import {validResult} from '../../../../shared/training'

export function readStored(key) {
  try {return JSON.parse(localStorage.getItem(key))} catch {return null}
}
export function writeStored(key,value) {
  try {
    if(value===null)localStorage.removeItem(key)
    else localStorage.setItem(key,JSON.stringify(value))
    return true
  } catch {return false}
}

function localRecords(prefix) {
  const rows=[]
  try {
    for(const key of Object.keys(localStorage)){
      if(!key.startsWith(prefix))continue
      const record=readStored(key)
      if(validResult(record))rows.push(record)
    }
  } catch { /* In private browsing the in-memory log still works. */ }
  return rows
}
const guestPrefix='keepone.results.guest.'

// Guest results stay on this device. Account results use a per-owner outbox
// until Supabase acknowledges them, including edits to the effort rating.
export function useWorkoutLog(user) {
  const owner=user?.id
  const prefix=owner?'keepone.outbox.'+owner+'.':guestPrefix
  const [guests,setGuests]=useState(()=>owner?localRecords(guestPrefix):[])
  const [importing,setImporting]=useState(false)
  const [importError,setImportError]=useState(false)
  const [records,setRecords]=useState(()=>localRecords(prefix))
  const [status,setStatus]=useState({})
  const [loadFailed,setLoadFailed]=useState(false)
  const [refresh,setRefresh]=useState(0)
  const pending=useRef(new Map())
  const running=useRef(new Set())

  function mark(id,state){setStatus(s=>({...s,[id]:state}))}
  async function flush(id) {
    if(running.current.has(id))return
    running.current.add(id)
    try {
      while(pending.current.has(id)){
        const record=pending.current.get(id)
        mark(id,'saving')
        const {error}=await supabase.from('workout_results')
          .upsert({...record,user_id:owner},{onConflict:'user_id,id'}).select('id').single()
        if(error)throw error
        // A feedback tap during the request queues one more write for the same ID.
        if(pending.current.get(id)===record){
          pending.current.delete(id)
          writeStored(prefix+id,null)
          mark(id,'synced')
        }
      }
    } catch {
      mark(id,readStored(prefix+id)?'pending':'failed')
    } finally {
      running.current.delete(id)
    }
  }
  function save(record) {
    if(!validResult(record))return
    setRecords(previous=>[record,...previous.filter(r=>r.id!==record.id)])
    const local=writeStored(prefix+record.id,record)
    if(!owner){mark(record.id,local?'local':'failed');return}
    pending.current.set(record.id,record)
    flush(record.id)
  }
  function retry(){
    if(!owner)return
    pending.current.forEach((_,id)=>flush(id))
    setRefresh(v=>v+1)
  }
  // Shared devices may hold someone else's guest workouts. Only import on
  // an explicit action and remove local copies after a successful response.
  async function importGuests(){
    if(!owner || !guests.length || importing)return
    setImporting(true)
    setImportError(false)
    try {
      const {error}=await supabase.from('workout_results')
        .upsert(guests.map(row=>({...row,user_id:owner})),{onConflict:'user_id,id',ignoreDuplicates:true})
      if(error)throw error
      for(const row of guests)writeStored(guestPrefix+row.id,null)
      setGuests(localRecords(guestPrefix))
      setRecords(rows=>{
        const existing=new Set(rows.map(r=>r.id))
        return [...rows,...guests.filter(r=>!existing.has(r.id))]
      })
      retry()
    } catch {
      setImportError(true)
    } finally {setImporting(false)}
  }

  useEffect(()=>{
    if(!owner)return
    for(const row of localRecords(prefix)){
      pending.current.set(row.id,row)
      flush(row.id)
    }
    window.addEventListener('online',retry)
    return ()=>window.removeEventListener('online',retry)
  },[owner])

  useEffect(()=>{
    if(!owner)return
    let cancelled=false
    async function load(){
      try {
        // Include earlier streaks and badges even after a very active year.
        const remote=[]
        for(let from=0; ; from+=250){
          const {data,error}=await supabase.from('workout_results').select('*')
            .eq('user_id',owner).order('finished_at',{ascending:false}).order('id').range(from,from+249)
          if(error)throw error
          if(cancelled)return
          remote.push(...data.filter(validResult))
          if(data.length<250)break
        }
        setRecords(current=>{
          const byId=new Map(remote.map(record=>[record.id,record]))
          for(const record of current)byId.set(record.id,record)
          return [...byId.values()]
        })
        setLoadFailed(false)
      } catch {if(!cancelled)setLoadFailed(true)}
    }
    load()
    return ()=>{cancelled=true}
  },[owner,refresh])

  const results=[...records].sort((a,b)=>Date.parse(b.finished_at)-Date.parse(a.finished_at))
  return {results,save,retry,loadFailed,status,owner,guests,importGuests,importing,importError}
}
