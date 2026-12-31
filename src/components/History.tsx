import {useState,type FormEvent} from 'react'
import {createClient} from '@aws-amplifygen3/backend-client-js'

declare const CLOUD_URL:string, CLOUD_KEY:string
const db = CLOUD_URL && CLOUD_KEY ? createClient(CLOUD_URL,CLOUD_KEY) : null
type Row = {id:string,rating:number,created_at:string}
export default function History(){
  const [rows,setRows]=useState<Row[]>([])
  const [user,setUser]=useState('')
  const [status,say]=useState('')
  const [busy,setBusy]=useState(false)
  const [register,join]=useState(false)
  if(!db) return null
  const client=db
  async function perform(work:()=>Promise<void>){
    setBusy(true)
    say('')
    try { await work() } catch { say('Request failed. Check your connection or sign in again.') }
    finally {setBusy(false)}
  }
  async function refresh(){
    setRows([])
    const session=await client.auth.getSession()
    const email=session.data?.session?.user.email
    setUser(email||'')
    if(!email){say('Sign in to see saved entries.');return}
    const result=await client.from('checkins').select('id,rating,created_at').order('created_at',{ascending:false}).limit(30)
    if(result.error) throw result.error
    setRows(result.data as Row[])
  }
  function login(event:FormEvent<HTMLFormElement>){
    event.preventDefault()
    const form=event.currentTarget
    const data=new FormData(form)
    const email=String(data.get('email')).trim(),password=String(data.get('password'))
    void perform(async()=>{
      const result=register?await client.auth.signUp.email({email,password,name:'Student'}):await client.auth.signIn.email({email,password})
      if(result.error){say('Could not sign in or register. Check your email and password.');return}
      form.reset()
      join(false)
      await refresh()
    })
  }
  return <details className="plan">
    <summary>Private history · Optional sign-in</summary>
    <p>Only ratings you choose to save and their dates go to your AWS account history. Use fictional examples during testing. Clear session hides this view but does not sign you out or delete saved ratings. Sign out on shared devices.</p>
    <fieldset disabled={busy}>
      {!user?<><button onClick={()=>perform(refresh)}>Resume existing session</button>
        <form onSubmit={login}>
          <label>Email <input name="email" autoComplete="username" type="email" required/></label>
          <label>Password <input name="password" autoComplete={register?'new-password':'current-password'} type="password" required minLength={8}/></label>
          <button>{register?'Create account':'Sign in'}</button>
        </form><button onClick={()=>join(!register)}>{register?'Use existing account':'Register instead'}</button></>:
        <><p>{user}</p>
          <button onClick={()=>perform(async()=>{
            const result=await client.auth.signOut()
            setRows([]);setUser('')
            if(result.error) say('Sign-out failed. Please retry.')
          })}>Sign out</button>
          <form onSubmit={event=>{
            event.preventDefault()
            const form=event.currentTarget
            const rating=Number(new FormData(form).get('rating'))
            void perform(async()=>{
              const result=await client.from('checkins').insert({rating})
              if(result.error) throw result.error
              form.reset()
              await refresh()
            })
          }}>
            <label>Self-rated worry, 1 (little) to 10 (intense) <input required name="rating" type="number" min="1" max="10"/></label>
            <button>Save rating to cloud</button>
          </form>
          <button onClick={()=>perform(refresh)}>Refresh history</button>
          <h3>Last 30 ratings · newest first</h3>
          {rows.map(row=><p key={row.id}>{new Date(row.created_at).toLocaleString()} · {row.rating}/10 <meter min={0} max={10} value={row.rating}/>
            <button onClick={()=>perform(async()=>{
              if(!confirm('Delete this saved rating?'))return
              const result=await client.from('checkins').delete().eq('id',row.id)
              if(result.error) throw result.error
              await refresh()
            })}>Delete</button></p>)}
        </>}
    </fieldset><p role="status">{status}</p>
  </details>
}
