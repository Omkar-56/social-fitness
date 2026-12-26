import {readFileSync} from 'node:fs'
import {parseEnv} from 'node:util'
import {setTimeout as delay} from 'node:timers/promises'

const envPath=new URL('../../../.env.local',import.meta.url)
export function config(){
  // The setup dialog can supply or replace a key while the server is running.
  let local={}
  try{local=parseEnv(readFileSync(envPath,'utf8'))}catch{}
  const key=process.env.GEMINI_API_KEY||local.GEMINI_API_KEY||process.env.GOOGLE_API_KEY
  const model=process.env.GEMINI_MODEL||local.GEMINI_MODEL||'gemini-3.5-flash-lite'
  return {key,model}
}

export class GeminiError extends Error {
  constructor(code){super(code);this.code=code}
}

// Do not return a provider error body, authorization header or prompt to the client.
export async function generate({input,schema,instruction,timeout=15000,signal},options={}){
  const {key,model,request=fetch}={...config(),...options}
  if(!key)throw new GeminiError('missing_key')
  const limit=AbortSignal.timeout(timeout)
  let response
  try{
    const deadline=signal?AbortSignal.any([limit,signal]):limit
    const send=()=>request('https://generativelanguage.googleapis.com/v1beta/interactions',{
      method:'POST',signal:deadline,
      headers:{'Content-Type':'application/json','x-goog-api-key':key,'Api-Revision':'2026-05-20'},
      body:JSON.stringify({model,input,store:false,system_instruction:instruction,
        response_format:schema?{type:'text',mime_type:'application/json',schema}:undefined})
    })
    response=await send()
    // One transient outage retry within the original deadline. Never retry quota or credentials.
    if(response.status===503){
      await response.body?.cancel()
      const after=Number(response.headers.get('retry-after'))
      await delay(after>0?after*1000:1000,undefined,{signal:deadline})
      response=await send()
    }
  }catch{
    throw new GeminiError(limit.aborted?'timeout':'connection')
  }
  if(!response.ok){
    const issues={400:'invalid_request',401:'key_rejected',403:'access_denied',404:'model_unavailable',429:'quota'}
    throw new GeminiError(issues[response.status]||'unavailable')
  }
  try{
    const data=await response.json()
    const result=data.steps?.findLast(step=>step.type==='model_output')
    const text=result?.content?.filter(p=>p.type==='text').map(p=>p.text).join('').trim()
    if(data.status!=='completed'||!text)throw Error()
    return schema?JSON.parse(text):text
  }catch{throw new GeminiError('invalid_response')}
}
