import { useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import { Button, Sheet } from '../../components/index.jsx'
import { validPlan } from '../../../../shared/week'

const url=import.meta.env.VITE_SUPABASE_URL
const key=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
export const supabase=url && key ? createClient(url,key) : null

export async function getPlan(user){
  const {data,error}=await supabase.from('weekly_plans').select('plan').eq('user_id',user.id).maybeSingle()
  if(error) throw error
  if(data && !validPlan(data.plan)) throw Error('Unsupported plan')
  return data?.plan
}
export async function storePlan(user,plan){
  const {error}=await supabase.from('weekly_plans').upsert({user_id:user.id,plan}).select('user_id').single()
  if(error) throw error
}

export function Account({initialMode,close,user,hasPlan,signOut,newWeek}){
  const [mode,setMode]=useState(initialMode)
  const [email,setEmail]=useState('')
  const [pending,setPending]=useState(false)
  const [message,setMessage]=useState('')
  const [confirm,setConfirm]=useState(false)
  const signup=mode==='signup'
  const heading=user?'Your account':confirm?'Check your inbox':signup?'Create an account':'Sign in'
  async function submit(e){
    e.preventDefault()
    if(!supabase || pending) return
    const password=new FormData(e.currentTarget).get('password')
    setMessage('')
    setPending(true)
    try {
      const credentials={email:email.trim(),password}
      const {data,error}=signup ?
        await supabase.auth.signUp({...credentials,options:{emailRedirectTo:window.location.origin+'/'}}) :
        await supabase.auth.signInWithPassword(credentials)
      if(error) throw error
      if(!data.session) setConfirm(true)
    } catch (error){
      setMessage(error.message==='Failed to fetch'?'Couldn’t connect. Try again when you’re online.':error.message)
    } finally {setPending(false)}
  }
  return <Sheet title={heading} onClose={close}>
    {user ? <>
      <p className="break-all mb-5">{user.email}</p>
      {hasPlan && <Button onClick={newWeek}>Plan another week</Button>}
      <button className="minor w-full" onClick={signOut}>Sign out</button>
    </> : confirm ? <>
      <p className="mb-5">Open the confirmation email for <strong>{email}</strong> in this browser, then sign in. Your guest plan will stay here until you save it to your account.</p>
      <Button onClick={()=>{setConfirm(false);setMode('signin')}}>Go to sign in</Button>
    </> : <>
      <p className="mb-5">{hasPlan?'Your guest plan stays in this browser. Sign in to see your saved week or add this plan to a new account.':'Save your plan and open it on another device.'}</p>
      {supabase?<form onSubmit={submit} className="flex flex-col gap-4">
        <label>Email<input type="email" required autoComplete="email" placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)}/></label>
        <label>Password<input name="password" type="password" required minLength={signup?8:1} placeholder={signup?'At least 8 characters':'Enter your password'} autoComplete={signup?'new-password':'current-password'}/></label>
        {message && <p role="alert" className="error">{message}</p>}
        <Button busy={pending}>{heading}</Button>
        <button className="minor" type="button" onClick={()=>{setMode(signup?'signin':'signup');setMessage('')}}>
          {signup?'Already have an account? Sign in':'New here? Create an account'}
        </button>
      </form>:<p role="alert">Accounts are unavailable. You can still continue as a guest.</p>}
      {hasPlan && <button className="minor w-full text-lime" onClick={newWeek}>Plan another week as a guest</button>}
    </>}
  </Sheet>
}
