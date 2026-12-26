import {test} from 'node:test'
import assert from 'node:assert/strict'
import {coach,cleanReply,validQuestion} from '../backend/src/coach/coach.js'
import {initial} from '../shared/week.js'
import {generate} from '../backend/src/ai/gemini.js'

const answer={message:'A rough estimate for this plate. How much oil was used?',
  estimate:{kcalLow:410,kcalHigh:540,proteinLow:22,proteinHigh:32,portions:'One bowl of dal and a small serving of rice.'}}
// Synthetic JPEG framing is enough for the mock transport. No personal photos.
const photo='data:image/jpeg;base64,'+Buffer.concat([Buffer.from([255,216,255]),Buffer.alloc(124),Buffer.from([255,217])]).toString('base64')
const fixture='test-credential'
test('small servings keep tenths of a gram and one source of nutrient totals',()=>{
  const reply=cleanReply({message:'This has 1 g protein. How large was it?',
    estimate:{...answer.estimate,portions:'Half a banana',kcalLow:47.5,kcalHigh:55,proteinLow:.53,proteinHigh:.68}})
  assert.deepEqual(reply.estimate,{portions:'Half a banana',kcalLow:47,kcalHigh:55,proteinLow:.5,proteinHigh:.7})
  assert.equal(reply.message,'How large was it?')
})
function fake(output=answer){
  return Response.json({status:'completed',steps:[{type:'model_output',content:[{type:'text',text:JSON.stringify(output)}]}]})
}
test('photo, follow-up question and daily budgets are submitted without identity or group data',async()=>{
  let sent
  const request=async(url,options)=>{
    assert.equal(new URL(url).hostname,'generativelanguage.googleapis.com')
    assert.equal(options.headers['x-goog-api-key'],fixture)
    sent=JSON.parse(options.body)
    return fake()
  }
  const body={message:'',photo,preferences:{...initial,daily:{2:5},accountId:'private-identity'},
    history:[{role:'user',text:'veggie meals',email:'hidden-email'}],group:'hidden-group'}
  const result=await coach(body,{request,key:fixture})
  assert.deepEqual(result,{...answer,source:'gemini'})
  assert.equal(sent.store,false)
  assert.equal(sent.input[1].mime_type,'image/jpeg')
  assert.equal(sent.input[1].data,photo.split(',')[1])
  const text=JSON.parse(sent.input[0].text)
  assert.deepEqual(text.plan.minutes,[10,5,10])
  assert.match(text.question,/calories/)
  assert.doesNotMatch(JSON.stringify(sent),/private-identity|hidden-email|hidden-group|test-credential/)
  await coach({message:'Actually it was half a bowl',history:[{role:'assistant',text:answer.message}]},{request,key:fixture})
  assert.equal(sent.input.length,1)
  assert.match(sent.input[0].text,/half a bowl/)
})
test('symptoms including chest pain stay local, even if photo and key are present',async()=>{
  let calls=0
  for(const message of ['My knee hurts','I feel dizzy','I have chest tightness','I can’t breathe','What diet treats diabetes?']){
    const result=await coach({message,photo},{key:fixture,request:async()=>{calls++;return fake()}})
    assert.equal(result.source,'safety')
    if(/chest|breathe/.test(message))assert.match(result.message,/emergency number/)
  }
  assert.equal(calls,0)
})
test('local responses never simulate a photo analysis or a Gemini answer',async()=>{
  const result=await coach({message:'What does my plan look like?',preferences:initial},{key:''})
  assert.equal(result.source,'guide')
  assert.match(result.message,/10, 10, 10/)
  await assert.rejects(()=>coach({message:'',photo},{key:''}),{code:'missing_key'})
})
test('rejects malformed uploads, excessive context and implausible or reversed estimates',()=>{
  for(const body of [{},{message:'  '},{message:'a'.repeat(1201)},{message:'hi',history:[{role:'system',text:'hey'}]},
    {message:'hi',photo:'data:image/svg+xml,<svg/>'},{message:'hi',photo:photo+'1'},{message:'hi',photo:'https://example.org/a.png'}]){
    assert.equal(validQuestion(body),false)
  }
  for(const change of [{proteinLow:-1},{kcalLow:990},{kcalHigh:'100'},{proteinHigh:0},{portions:''}]){
    assert.throws(()=>cleanReply({...answer,estimate:{...answer.estimate,...change}}),{code:'invalid_response'})
  }
})
test('provider errors are safe to surface and distinguish quota from authentication',async()=>{
  for(const [status,code] of [[403,'access_denied'],[401,'key_rejected'],[429,'quota'],[404,'model_unavailable'],[500,'unavailable']]){
    await assert.rejects(()=>generate({input:'hello'},{key:fixture,request:async()=>new Response('hidden '+fixture,{status})}),{code,message:code})
  }
})
test('a transient 503 is retried once while quota errors stop immediately',async()=>{
  let calls=0
  const request=async()=>++calls===1?new Response(null,{status:503}):fake({message:'Ready'})
  assert.equal((await generate({input:'hello',schema:{}},{request,key:fixture})).message,'Ready')
  assert.equal(calls,2)
  calls=0
  await assert.rejects(()=>generate({input:'hello'},{key:fixture,request:async()=>{
    calls++
    return new Response(null,{status:429})
  }}),{code:'quota'})
  assert.equal(calls,1)
})
