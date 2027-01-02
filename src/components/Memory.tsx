import {useState} from 'react'
import {db,readMemory} from '../utils/cloud'

export default function Memory({email}:{email:string}){
  const [entry,show]=useState<Awaited<ReturnType<typeof readMemory>>>(null)
  const [value,edit]=useState('')
  const [status,say]=useState('')
  const [busy,lock]=useState(false)
  async function sync(mode:'load'|'save'|'delete'){
    if(!db||busy)return
    if(mode==='delete'&&!confirm('Permanently delete your saved study memory?'))return
    lock(true);say('')
    try{
      const record=await readMemory()
      if(!record||record.email!==email)throw Error()
      if(mode!=='load'){
        if(!entry||entry.id!==record.id||entry.note!==record.note){
          say('Your saved memory changed. Reload it before editing.')
          return
        }
        const table=db.from('student_memories')
        const note=value.trim()
        const res=mode==='delete'?await table.delete().eq('owner_id',record.id):
          record.note?await table.update({note}).eq('owner_id',record.id):await table.insert({note})
        if(res.error)throw res.error
        const check=await readMemory()
        if(!check||check.id!==record.id||check.note!==(mode==='delete'?'':note))throw Error()
        show(check);edit(check.note)
        say(mode==='delete'?'Study memory deleted.':'Study memory saved.')
        window.dispatchEvent(new Event('bloom-memory-change'))
      }else{
        show(record);edit(record.note)
        say(record.note?'Your saved memory is ready.':'No saved memory yet.')
      }
    }catch{say('Could not verify your memory. Check your sign-in and reload it.')}
    finally{lock(false)}
  }
  return <section className="memoryPanel">
    <h3>Private study memory</h3>
    <p>Save one note about your goals and preferences to this AWS account. Ask “What do you remember?” to retrieve it. Keep sensitive details out. Chats are not saved.</p>
    <button disabled={busy} onClick={()=>sync('load')}>{entry?'Reload memory':'Manage memory'}</button>
    {entry&&<>
      <label>Study goals and preferences<textarea maxLength={800} rows={4} value={value} onChange={e=>edit(e.target.value)} disabled={busy} placeholder="I study engineering and prefer short worked examples."/></label>
      <button disabled={busy||!value.trim()||entry.note===value.trim()} onClick={()=>sync('save')}>Save memory to AWS</button>
      {entry.note&&<button disabled={busy} onClick={()=>sync('delete')}>Delete memory</button>}
      <button disabled={busy} onClick={()=>{edit('');show(null);say('')}}>Hide memory</button>
    </>}
    <p role="status">{status}</p>
  </section>
}
