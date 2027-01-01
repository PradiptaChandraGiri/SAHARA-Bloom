import {useAcademic} from './AcademicData'
import {useState,type FormEvent} from 'react'
import {createClient} from '@aws-amplifygen3/backend-client-js'

declare const CLOUD_URL:string, CLOUD_KEY:string
const db = CLOUD_URL && CLOUD_KEY ? createClient(CLOUD_URL,CLOUD_KEY) : null
type Row = {id:string,rating:number,created_at:string}
export default function History(){
  const {exportData,load}=useAcademic()
  const [copies,list]=useState<{id:string,created_at:string}[]>([])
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
    list([]);setRows([])
    const session=await client.auth.getSession()
    const email=session.data?.session?.user.email
    setUser(email||'')
    if(!email){say('Sign in to see saved entries.');return}
    const result=await client.from('checkins').select('id,rating,created_at').order('created_at',{ascending:false}).limit(30)
    if(result.error) throw result.error
    setRows(result.data as Row[])
    const backups=await client.from('academic_snapshots').select('id,created_at').order('created_at',{ascending:false}).limit(20)
    if(backups.error)throw backups.error
    list(backups.data as {id:string,created_at:string}[])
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
    <p>You can save ratings and study backups separately. Use fictional examples during testing. Clear session hides this view but does not sign you out or delete cloud data. Sign out on shared devices.</p>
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
            list([]);setRows([]);setUser('')
            if(result.error) say('Sign-out failed. Please retry.')
          })}>Sign out</button>
          <h3>Study backups</h3>
          <p>Save classes, exams, assignments and cards to this account. Excludes mood notes, attempts and health records. Sign out and clear this tab before switching users.</p>
          <button onClick={()=>perform(async()=>{
            const payload=exportData()
            if(new Blob([payload]).size>750000){say('Too large for cloud backup. Download your study file on Today.');return}
            if(!confirm('Save the study data in this tab to '+user+'?'))return
            const session=await client.auth.getSession()
            if(session.data?.session?.user.email!==user)throw Error()
            const result=await client.from('academic_snapshots').insert({payload})
            if(result.error)throw result.error
            await refresh()
            say('Study backup saved.')
          })}>Save study backup</button>
          <p>Latest 20 backups</p>
          {copies.map(copy=><div key={copy.id}>
            {new Date(copy.created_at).toLocaleString()}
            <button onClick={()=>perform(async()=>{
              const result=await client.from('academic_snapshots').select('payload').eq('id',copy.id).limit(1)
              if(result.error || !result.data?.length)throw Error()
              if(load(result.data[0].payload))say('Study data restored.')
            })}>Restore backup</button>
            <button onClick={()=>perform(async()=>{
              if(!confirm('Delete this cloud backup permanently?'))return
              const result=await client.from('academic_snapshots').delete().eq('id',copy.id)
              if(result.error)throw result.error
              await refresh()
            })}>Delete backup</button>
          </div>)}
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
