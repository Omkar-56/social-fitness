import {config,GeminiError} from '../ai/gemini.js'
import {coach} from './coach.js'

export function availability(_req,res){
  res.set('Cache-Control','no-store').json({configured:!!config().key})
}

export async function coachRoute(req,res){
  const cancel=new AbortController()
  res.on('close',()=>{if(!res.writableEnded)cancel.abort()})
  res.set('Cache-Control','no-store')
  try{
    const result=await coach(req.body,{signal:cancel.signal})
    if(!cancel.signal.aborted)res.json(result)
  }catch(e){
    if(cancel.signal.aborted)return
    const error=e instanceof GeminiError?e.code:'unavailable'
    const status={invalid_input:400,quota:429,timeout:504,missing_key:503}
    res.status(status[error]||502).json({error})
  }
}
