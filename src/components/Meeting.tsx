import {useState} from 'react'

export default function Meeting(){
  const [topic,setTopic]=useState('Study workload')
  const [step,setStep]=useState('')
  const [date,setDate]=useState('')
  const [active,open]=useState(false)
  const [complete,check]=useState(false)
  return <section className="agenda">
    <h2>Counselor dashboard</h2>
    <p>For a meeting together on this device. Nothing is sent to a counselor. No journal or predictions are shown here.</p>
    {!active?<button onClick={()=>open(true)}>Start a shared session</button>:<>
      <label>Discussion topic<select value={topic} onChange={e=>setTopic(e.target.value)}>
        {['Study workload','Sleep routine','Campus life','Other'].map(t=><option key={t}>{t}</option>)}
      </select></label>
      <p>What would make the next week easier? Agree on one action and who will help.</p>
      <label>Agreed action<input value={step} maxLength={240} onChange={e=>{setStep(e.target.value);check(false)}}/></label>
      <label>Follow-up date<input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>
      <div className="actions">
        <button disabled={!step.trim()} aria-pressed={complete} onClick={()=>check(!complete)}>{complete?'Action completed':'Mark action complete'}</button>
        <button disabled={!step.trim()} onClick={()=>{
          if(!confirm('Save the topic, action and follow-up to a plain text file on this device?'))return
          const a=document.createElement('a')
          a.href=URL.createObjectURL(new Blob([[topic,step,complete?'Completed':'Open',date||'Follow-up undecided'].join('\n')],{type:'text/plain'}))
          a.download='meeting.txt'
          a.click()
          setTimeout(()=>URL.revokeObjectURL(a.href),10000)
        }}>Download agreement</button>
        <button onClick={()=>{open(false);setTopic('Study workload');setStep('');setDate('');check(false)}}>End and clear meeting</button>
      </div>
    </>}
  </section>
}
