import Agenda, {type StartStudy} from './Agenda'
import {useState,useEffect} from 'react'
import {Frown,Meh,Smile,SmilePlus,Annoyed,ArrowUpRight,Wind,CalendarDays,HeartPulse,MessageCircle} from 'lucide-react'
import {localDay} from '../utils/journal'
type Page='health'|'support'|'checkin'
import './today.css'

const moods=['Rough','Low','Okay','Good','Great']
const faces=[Frown,Annoyed,Meh,Smile,SmilePlus]
const colors=['#f4c7b4','#f2d7bb','#f6e3a3','#cce2c6','#96d4bf']
type Entry={mood:number,note:string}
type Log=Record<string,Entry>
export function recentDays(date:Date){
 return Array.from({length:7},(_,i)=>new Date(date.getFullYear(),date.getMonth(),date.getDate()+i-6,12))
}

function Pause(){
 const [end,setEnd]=useState(0)
 const [left,setLeft]=useState(60)
 useEffect(()=>{
   if(!end)return
   const timer=window.setInterval(()=>{
     const remaining=Math.max(0,Math.ceil((end-Date.now())/1000))
     setLeft(remaining)
     if(!remaining)setEnd(0)
   },250)
   return ()=>clearInterval(timer)
 },[end])
 return <section className="pause">
   <Wind size={22}/><div><h3>One quiet minute</h3>
   <p>{end?'Let your shoulders rest and breathe at your own pace.':left===0?'Time’s up. Take another minute if you like.':'A short break between classes.'}</p></div>
   <button onClick={()=>{setLeft(60);setEnd(end?0:Date.now()+60000)}}>{end?'Stop · '+left+'s':'Start 1 min'}</button>
 </section>
}

type Session = {
 goal:string, left:number, walk:number, deferred:number,
 done:number, total:number, next?:string
}
export default function Today({go,choose,session,start,toolkit}:{
 toolkit:()=>void,
 start:StartStudy,
 go:(page:Page)=>void, choose:(minutes:number)=>void, session:Session|null
}){
 const [now,setNow]=useState(()=>new Date())
 const today=localDay(now)
 const [log,save]=useState<Log>({})
 const [selected,select]=useState(today)
 const entry=log[selected]
 const [confirm,ask]=useState(false)
 useEffect(()=>{
   const tick=window.setInterval(()=>setNow(new Date()),30000)
   return ()=>clearInterval(tick)
 },[])
 useEffect(()=>{select(today)},[today])
 const hour=now.getHours()
 return <>
 <header className="dawn">
  <svg viewBox="0 0 320 150" aria-hidden="true">
   <circle cx="202" cy="80" r="55" fill="#f5bb68"/>
   <path d="M0 150 Q72 55 190 93 T340 59V150" fill="#94bca7"/>
   <path d="M0 150 Q83 148 165 111 T325 104V150" fill="#397f72"/>
   <path d="M108 150 Q248 108 330 130V150" fill="#145956"/>
   <path d="M92 53q8 -4 15 3q5 -10 15 -9 M123 32q6 -3 11 2q3 -7 10 -7" fill="none" stroke="#295e55" strokeWidth="2.7" strokeLinecap="round"/>
  </svg>
  <div><small>{now.toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long'})}</small>
  <h1>Good {hour<12?'morning':hour<17?'afternoon':'evening'}.</h1>
</div>
 </header>
 <section className="studyStrip" aria-label="Study session">
  {session ? <>
   <div>
    <small>{session.done} of {session.total} steps complete</small>
    <h2>{session.goal}</h2>
    <p>{session.next ? session.next+' next · '+session.left+' min left' :
      session.deferred || !session.total ? 'Leave a note for next time.' : 'All steps finished.'}
     {session.walk>0 && ' Walk · '+session.walk+' min'}
     {session.deferred>0 && ' Later · '+session.deferred+' min'}
    </p>
   </div>
   <button onClick={()=>go('checkin')}>{session.next?'Resume study':'Review plan'} <ArrowUpRight/></button>
  </> : <>
   <div><h2>Time before your next class?</h2>
    <p>Pick a gap, then set aside time for the walk.</p></div>
   <div className="gapChoices">{[10,25,45].map(m=>
    <button key={m} onClick={()=>choose(m)}>{m} min</button>)}
   </div>
  </>}
 </section>
 <button className="toolLink" onClick={toolkit}>Lecture notes, focus & student tools <ArrowUpRight size={18}/></button>
 <section className="moodbox">
  <h2>{selected===today?'How are you feeling today?':'How did you feel on '+selected+'?'}</h2>
  <div className="faces">{faces.map((Face,i)=><button key={i} aria-pressed={entry?.mood===i} onClick={()=>save({...log,[selected]:{mood:i,note:entry?.note||''}})}>
   <span style={{background:colors[i]}}><Face size={29} strokeWidth={1.6}/></span>{moods[i]}</button>)}</div>
  {selected===today && entry && <p role="status" className="dailyTip">{[
    'You chose Rough. If it helps, use Find support below to reach someone you trust.',
    'You chose Low. Try One quiet minute below before deciding what can wait.',
    'You chose Okay. Pick one manageable task for the next ten minutes.',
    'You chose Good. What helped today? Jot it down so you can try it again.',
    'You chose Great. Keep a little space for a break when planning your day.'
  ][entry.mood]}</p>}
  {entry&&<div className="memo">
    <label>What was on your mind? <small>Optional</small>
    <textarea key={selected} rows={2} maxLength={500} value={entry.note} placeholder="A lab deadline, lunch with friends…" onChange={e=>save({...log,[selected]:{...entry,note:e.target.value}})}/></label>
    <button onClick={()=>{const next={...log};delete next[selected];save(next)}}>Remove entry</button>
  </div>}
  <div className="weekhead"><h3><CalendarDays size={17}/> Your last 7 days</h3><small>This tab only</small></div>
  <div className="days">{recentDays(now).map(date=>{
   const day=localDay(date), value=log[day]
   return <button key={day} aria-pressed={day===selected} title={day+' '+(value?moods[value.mood]:'no entry')} onClick={()=>select(day)}>
    {date.toLocaleDateString(undefined,{weekday:'short'})}
    <span style={value?{background:colors[value.mood],color:'#163f3a'}:{}}>{date.getDate()}</span><small className='sr-only'> {day} {value?moods[value.mood]:'no entry'}</small>
   </button>
  })}</div>
  <details><summary>Journal privacy & storage</summary>
    <p>Moods and notes stay in this tab. Refreshing or closing the tab clears them.</p>
    {confirm?<><button onClick={()=>{save({});ask(false)}}>Delete all entries</button><button onClick={()=>ask(false)}>Cancel</button></>:<button onClick={()=>ask(true)}>Clear mood journal</button>}
  </details>
 </section>
 <Agenda now={now} start={start}/>
 <div className="quick">
  <button onClick={()=>go('checkin')}><CalendarDays/>{session?"View study plan":"Plan a study break"}<ArrowUpRight/></button>
  <button onClick={()=>go('health')}><HeartPulse/>Sleep & steps<ArrowUpRight/></button>
  <button onClick={()=>go('support')}><MessageCircle/>Find support<ArrowUpRight/></button>
 </div>
 <Pause/>
 </>
}
