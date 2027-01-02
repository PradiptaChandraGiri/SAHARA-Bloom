import {localDay} from '../utils/journal'
import {Files,useAcademic} from './AcademicData'
import {useState} from 'react'
import {agenda, conflicts, finish, calendar, revision, type Item} from '../utils/agenda'
import './agenda.css'

export type StartStudy = (title:string, minutes:number, walk:number)=>void
const stamp = (at:number) => new Date(at).toLocaleString(undefined,{
  month:'short', day:'numeric', year:'numeric', hour:'numeric', minute:'2-digit'
})

export default function Agenda({now,start}:{now:Date,start:StartStudy}) {
  const {items,setItems}=useAcademic()
  const [mode,setMode] = useState<'Class'|'Assignment'|'Exam'|null>(null)
  const [error,setError] = useState('')
  const [chosen,pickDay]=useState('')
  const days=Array.from({length:7},(_,i)=>new Date(now.getFullYear(),now.getMonth(),now.getDate()+i,12))
  const selected=days.some(d=>localDay(d)===chosen)?chosen:''
  const onDay=(day:string)=>items.filter(i=>!i.done&&localDay(new Date(i.at))===day).sort((a,b)=>a.at-b.at)
  const [walk,setWalk] = useState(5)

  const {classes,tasks,next,task,minutes,travel} = agenda(items,+now,walk)
  const inClass = next && next.at <= +now
  function add(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const title = String(data.get('title')).trim()
    const at = new Date(String(data.get('at'))).getTime()
    const duration = Number(data.get('duration'))
    if (!title || !Number.isFinite(at)) return setError('Enter a name and a valid local date and time.')
    const item = {exam:mode==='Exam',id:Math.max(0,...items.map(i=>i.id))+1,title,at,duration,pinned:false,done:false}
    if(items.length>=500 || at<0 || at>253402200000000)return setError('Use a date after 1970 and up to 500 entries.')
    if (duration && finish(item)<=Date.now()) return setError('Choose a class that has not ended yet.')
    if (conflicts(items,item)) return setError('This class overlaps another class. Check the start time and length.')
    setItems([...items,item])
    setMode(null)
    setError('')
  }
  function change(item:Item,key:'done'|'pinned') {
    setItems(items.map(i=>i===item?{...i,[key]:!i[key]}:i))
  }
  return <section className="agenda" id="schedule" tabIndex={-1}>
    <h2>Classes & assignments</h2>
    <p>Local time · This tab only. Refreshing clears your schedule.</p>
    <div className="weekStrip" role="group" aria-label="Plan the next seven days">
      {days.map(d=>{
        const key=localDay(d)
        const count=onDay(key).length
        return <button key={key} disabled={!!mode} aria-label={key+' · '+count+' scheduled'} aria-pressed={key===selected}
          onClick={()=>pickDay(selected===key?'':key)}>
          <small>{d.toLocaleDateString(undefined,{weekday:'short'})}</small>
          <b>{d.getDate()}</b>
          <i className={count?'booked':''}/>
        </button>
      })}
    </div>
    {selected&&<div className="dayResult" role="status">
      <strong>{new Date(selected+'T12:00').toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'short'})}</strong>
      {onDay(selected).map(i=><p key={i.id}>{new Date(i.at).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'})} · {i.title}</p>)}
      {!onDay(selected).length&&<p>No events yet. Choose an option below to plan this day.</p>}
    </div>}
    <div className="actions">{(['Class','Assignment','Exam'] as const).map(kind=>
      <button key={kind} aria-pressed={mode===kind} onClick={()=>{setMode(kind);setError('')}}>Add {kind.toLowerCase()}</button>)}</div>
    {mode && <form key={mode} onSubmit={add}>
      <label>{mode} name<input required name="title" maxLength={80}/></label>
      <label>{mode!=='Assignment'?'Starts':'Due'}<input required name="at" type="datetime-local" defaultValue={selected?selected+'T09:00':''}/></label>
      {mode!=='Assignment' && <label>Length in minutes<input required name="duration" type="number" defaultValue={60} min={1} max={720}/></label>}
      {error && <p role="alert">{error}</p>}
      <div className="actions"><button type="submit">Save {mode.toLowerCase()}</button>
      <button type="button" onClick={()=>setMode(null)}>Cancel</button></div>
    </form>}
    {(next||task) && <div className="suggestion" aria-live="polite">
      {next && <><h3>{inClass?'In progress':next.exam?'Next exam':'Next class'} · {next.title}</h3>
        <p>{stamp(next.at)} · {next.duration} min</p>
        <label>Walking time<select value={walk} onChange={e=>setWalk(Number(e.target.value))}>
          {[0,5,10,15,20].map(n=><option key={n} value={n}>{n} min</option>)}
        </select></label></>}
      {task && <p>{task.pinned?'Pinned':task.at<+now?'Overdue':'Earliest deadline'} · <strong>{task.title}</strong></p>}
      {!minutes ? <p>{inClass?'Check back after class.':'Keep the remaining time for getting to class.'}</p> :
        <button onClick={()=>{
          const fresh=agenda(items,Date.now(),walk)
          if(fresh.minutes) start(task?.title||'',fresh.minutes,fresh.travel)
        }}>Plan {minutes-travel} min{task?' for '+task.title:''}</button>}
    </div>}
    {classes.filter(i=>i.exam && i.at>+now).map(exam=>{
      const {days,reviews}=revision(exam,+now)
      return <article key={exam.id} className="suggestion">
        <h3>{exam.title} · {days===0?'Today':days===1?'Tomorrow':days+' days left'}</h3>
        <p>{stamp(exam.at)} · Suggested revision dates</p>
        {reviews.map(r=><p key={r.date}><strong>{r.date}</strong> · {r.activity}</p>)}
        {!reviews.length && <p>Check the room and pack what you need.</p>}
        {!!minutes && <button onClick={()=>{
          const fresh=agenda(items,Date.now(),walk)
          if(fresh.minutes)start(('Revise '+exam.title).slice(0,80),fresh.minutes,fresh.travel)
        }}>Revise for {minutes-travel} min</button>}
      </article>
    })}
    <details><summary>Study reminders</summary>
      <p>Import a check-in into your calendar and enable its alerts. WhatsApp opens a draft for you to send. No grades, journal or event names are included.</p>
      <form onSubmit={e=>{
        e.preventDefault()
        const at=new Date(String(new FormData(e.currentTarget).get('time'))).getTime()
        if(!Number.isFinite(at)||at<=Date.now()){alert('Choose a future time.');return}
        const a=document.createElement('a')
        a.href=URL.createObjectURL(new Blob([calendar(at)],{type:'text/calendar'}))
        a.download='study-reminder.ics'
        a.click()
        setTimeout(()=>URL.revokeObjectURL(a.href),10000)
      }}>
        <label>Reminder time<input required name="time" type="datetime-local"/></label>
        <button type="submit">Download calendar reminder</button>
      </form>
      <a href="https://wa.me/?text=Could%20we%20check%20in%20about%20studying%20today%3F" target="_blank" rel="noreferrer">Open WhatsApp draft ↗</a>
    </details>
    <Files/>
    {items.length>0 && <ul>{[...classes,...tasks].map(item=><li key={item.id} id={'item-'+item.id} tabIndex={-1}>
      <strong>{item.title}</strong>
      <p>{item.duration ? (finish(item)<=+now?'Ended':item.exam?'Exam':'Class') : item.done?'Finished':item.at<+now?'Overdue':'Due'} · {stamp(item.at)}
      {item.duration>0 && ' · '+item.duration+' min'}</p>
      <div className="actions">
        {!item.duration && <>
          <button onClick={()=>change(item,'done')}>{item.done?'Reopen':'Mark done'}</button>
          {!item.done && <button aria-pressed={item.pinned} onClick={()=>change(item,'pinned')}>{item.pinned?'Unpin':'Pin'}</button>}
        </>}
        <button aria-label={'Remove '+item.title} onClick={()=>setItems(items.filter(i=>i!==item))}>Remove</button>
      </div>
    </li>)}</ul>}
  </section>
}
