import Tutor from './Tutor'
import Discover from './Discover'
import {useEffect,useState} from 'react'
import {BookOpen, Compass, Clock3, GraduationCap, MessagesSquare, NotebookPen, Wallet, Route} from 'lucide-react'
import {useAcademic} from './AcademicData'
import {rescue,attendance,grade} from '../utils/life'
import './life.css'

const clock=(n:number)=>new Date(n).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'})
function download(name:string,body:string){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([body],{type:'text/plain;charset=utf-8'}))
  a.download=name+'.txt'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}

function Rescue({go}:{go:(page:number)=>void}){
  const {items}=useAcademic()
  const [span,horizon]=useState(180)
  const [walk,travel]=useState(5)
  const [cap,chunk]=useState(25)
  const [delay,wait]=useState(0)
  const [work,estimate]=useState<Record<number,number>>({})
  const [time,setTime]=useState(Date.now)
  useEffect(()=>{
    const timer=setInterval(()=>setTime(Date.now()),30000)
    return ()=>clearInterval(timer)
  },[])
  const now=Math.ceil(time/60000)*60000
  const {queue,blocks,total}=rescue(items,work,now,span,cap,walk,delay)
  const later=queue.reduce((n,t)=>n+t.left,0)
  const line=(b:typeof blocks[number])=>clock(b.start)+' – '+clock(b.end)+'  '+b.title
  return <>
    <h2>Rebuild my day</h2>
    <p>Adjust the time you have. Bloom fits unfinished assignments around classes and exams, with five minutes between work blocks.</p>
    {!queue.length && <div className="notice">Add an assignment on Today to see your plan. Include a class or exam to protect its time. <button onClick={()=>go(0)}>Open my schedule</button></div>}
    <div className="fields">
      <label>Plan the next<select value={span} onChange={e=>horizon(+e.target.value)}>{[60,120,180,240,360,480].map(n=><option key={n} value={n}>{n/60} h</option>)}</select></label>
      <label>Focus limit<select value={cap} onChange={e=>chunk(+e.target.value)}>{[10,15,25,40].map(n=><option key={n} value={n}>{n} min</option>)}</select></label>
      <label>Walk each way<select value={walk} onChange={e=>travel(+e.target.value)}>{[0,5,10,15,30].map(n=><option key={n} value={n}>{n} min</option>)}</select></label>
      <label>Start in<select value={delay} onChange={e=>wait(+e.target.value)}>{[0,10,20,30,45,60].map(n=><option key={n} value={n}>{n} min</option>)}</select></label>
    </div>
    {!!queue.length && <>
      <h3>How much work is left?</h3>
      <p>Pinned tasks go first, then earliest deadlines. Estimates start at 30 minutes. This preview moves with the clock and leaves your calendar unchanged.</p>
      {queue.map(t=><label className="effort" key={t.id}><span>{t.title}<small>{t.at<now?'Deadline passed':'Due '+new Date(t.at).toLocaleString()}</small></span>
        <select value={work[t.id]??30} onChange={e=>estimate({...work,[t.id]:+e.target.value})}>{[5,10,15,20,30,45,60,90,120,180,240].map(n=><option key={n} value={n}>{n} min</option>)}</select></label>)}
      <div className="notice" role="status"><strong>{total} min fit · {later} min unscheduled</strong>
        {queue.filter(t=>t.left).map(t=><p key={t.id}>{t.title} · {t.left} min left. {t.at<now?'Check late submission options.':'Try a longer window or ask for help.'}</p>)}
      </div>
      {blocks.map(b=><div className="slot" key={b.start}><strong>{clock(b.start)} – {clock(b.end)}</strong> {b.title}</div>)}
      <button onClick={()=>download('today',[new Date(now).toLocaleString(),...blocks.map(line),...queue.filter(t=>t.left).map(t=>t.title+' · '+t.left+' min unscheduled')].join('\n'))}>Download this plan</button>
    </>}
  </>
}

function Focus(){
  const [minutes,setMinutes]=useState(15)
  const [seconds,setSeconds]=useState(900)
  const [end,setEnd]=useState(0)
  const [goal,name]=useState('')
  const [notes,note]=useState('')
  const [next,resume]=useState('')
  useEffect(()=>{
    if(!end)return
    const update=()=>{
      const remaining=Math.max(0,Math.ceil((end-Date.now())/1000))
      setSeconds(remaining)
      if(!remaining)setEnd(0)
    }
    const timer=setInterval(update,250)
    return ()=>clearInterval(timer)
  },[end])
  return <>
    <h2>Focus room</h2>
    <label>One finish line<input value={goal} onChange={e=>name(e.target.value)} placeholder="Solve question 3 without hints"/></label>
    <div className="choices">{[5,15,25,45].map(n=><button key={n} disabled={!!end} aria-pressed={minutes===n} onClick={()=>{setMinutes(n);setSeconds(n*60)}}>{n} min</button>)}</div>
    <div className="count" role="timer">{Math.floor(seconds/60)}:{String(seconds%60).padStart(2,'0')}</div>
    <div className="choices">
      <button onClick={()=>{if(end){setSeconds(Math.max(0,Math.ceil((end-Date.now())/1000)));setEnd(0)}else setEnd(Date.now()+(seconds||minutes*60)*1000)}}>{end?'Pause timer':seconds===minutes*60?'Start timer':seconds?'Resume timer':'Repeat timer'}</button>
      <button onClick={()=>{setEnd(0);setSeconds(minutes*60)}}>Reset timer</button>
    </div>
    <p role="status">{seconds===0&&!end?'Time is up. Stretch if comfortable and leave yourself a restart note.':'The timer continues across Bloom tabs. Keep this page open.'}</p>
    <label>Distractions to handle later<textarea value={notes} onChange={e=>note(e.target.value)} placeholder="Reply to the group chat after this block"/></label>
    <label>When I come back, start with…<input value={next} onChange={e=>resume(e.target.value)}/></label>
    <button onClick={()=>download('focus',[goal,notes,next].join('\n\n'))}>Save restart note</button>
  </>
}

function Numbers({labels,defaults,render}:{labels:string[],defaults:string[],render:(values:number[])=>string}){
  const [values,set]=useState(defaults)
  return <><div className="fields">{labels.map((label,i)=><label key={label}>{label}
    <input type="number" min="0" step="any" value={values[i]} onChange={e=>set(values.map((v,j)=>j===i?e.target.value:v))}/></label>)}</div>
    <div className="notice" role="status">{values.some(v=>!v||!Number.isFinite(+v)||+v<0)?'Fill in each field with a non-negative number.':render(values.map(Number))}</div></>
}
function Grades(){
  return <>
    <h2>Can I reach my target?</h2>
    <p>Try the example numbers or enter yours. Check your course rules for rounding, weighting and exceptions.</p>
    <h3>Attendance recovery</h3>
    <Numbers labels={['Classes attended','Classes held','Target %']} defaults={['14','20','75']} render={([a,b,c])=>{
      const r=attendance(a,b,c)
      return !r?'Use whole counts, attended ≤ held, and a target of 1–100%.':r.rate.toFixed(2)+'% so far. '+(!r.needed?'Target met.':r.needed===Infinity?'A perfect record is no longer possible.':'Attend the next '+r.needed+' consecutive classes to reach your target.')
    }}/>
    <h3>Final assessment</h3>
    <Numbers labels={['Average on completed work %','Remaining weight %','Overall target %']} defaults={['72','40','80']} render={([a,b,c])=>{
      const r=grade(a,b,c)
      return r===null?'Use percentages up to 100 with a positive remaining weight.':r>100?'This target needs more than 100%. Ask your instructor about available options.':r<=0?'The completed work already covers this target under simple weighting.':'Aim for at least '+Math.ceil(r*100)/100+'% on the remaining work.'
    }}/>
  </>
}
function Budget(){
  return <>
    <h2>Make it to payday</h2><p>Use one currency throughout. Replace the example amounts with your own.</p>
    <Numbers labels={['Money available','Bills still due','Reserve to protect','Days to cover']} defaults={['3000','900','300','15']} render={([balance,bills,reserve,days])=>{
      if(!Number.isInteger(days)||days<1)return 'Enter at least one whole day.'
      const left=Math.round(balance*100)-Math.round(bills*100)-Math.round(reserve*100)
      return left<0?'Short by '+(-left/100).toFixed(2)+'. Check campus meal support or ask student services about emergency funds.':(Math.floor(left/days)/100).toFixed(2)+' per day for food, travel and other spending. '+(left/100).toFixed(2)+' available after bills and reserve.'
    }}/>
    <p>This is a simple spending estimate. No bank connection or account details needed.</p>
  </>
}

import Lecture from './Lecture'
const situations=[
  ['Missed a lecture','a class I missed','Could you share the topic list, any assigned work and one resource to help me catch up?','Check the course page, then write down one question before office hours.'],
  ['Deadline conflict','an upcoming deadline','Could we discuss a revised deadline or a smaller first submission? I understand that course rules apply.','Include the original due date and a realistic alternative.'],
  ['Group project','our group project','Can we agree on one owner and a check-in date for each part? I can start with the task below.','List the next handoff and ask each teammate to confirm.'],
  ['Accessibility','access to course materials','Could you point me to accessible copies, captions or the process for requesting accommodations?','Start with your campus accessibility office. Share personal details only when needed.'],
  ['Food or housing','student support','Could we arrange a private conversation about meal assistance, housing or emergency support?','Contact campus student services or housing. Ask about eligibility and opening hours.'],
  ['Commute or internet','access to classes','Are there offline materials, transit passes, device loans or study spaces available?','Ask the library about loan periods and download resources before travelling.'],
  ['New on campus','meeting other students','Is there a study group or a low-pressure campus event I could join this week?','Try one event or invite a classmate to review a topic for ten minutes.'],
  ['Internships','an internship application','Could you review one project on my CV or suggest someone for a short practice interview?','Bring one example explaining the situation, your task, what you did and the result.']
]
function Reach(){
  const [i,choose]=useState(0)
  const [context,add]=useState('')
  const [recipient,to]=useState('')
  const [,topic,ask,hint]=situations[i]
  const draft='Hello'+(recipient.trim()?' '+recipient.trim():'')+',\n\nI’m writing about '+topic+'. '+ask+'\n\n'+context.trim()+'\n\nThank you.'
  return <>
    <h2>Find the words</h2>
    <p>Choose a situation to prepare a request. Nothing is sent automatically.</p>
    <label>I need help with<select value={i} onChange={e=>{choose(+e.target.value);add('');to('')}}>{situations.map(([t],n)=><option key={t} value={n}>{t}</option>)}</select></label>
    <div className="notice">{hint}</div>
    <label>Who are you asking?<input value={recipient} onChange={e=>to(e.target.value)} placeholder="Professor, classmate or campus team"/></label>
    <label>Details to include<textarea value={context} onChange={e=>add(e.target.value)} placeholder="Course, deadline or proposed next step"/></label>
    <label>Message preview<textarea readOnly rows={7} value={draft}/></label>
    <button onClick={()=>download('request',draft)}>Download request</button>
  </>
}
const features=[
  ['Lectures',NotebookPen],['Replan',Route],['Focus',Clock3],
  ['Grades',GraduationCap],['Money',Wallet],['Ask for help',MessagesSquare],['Discover',Compass],['Tutor',BookOpen]
] as const
export default function Life({go,visible,request}:{request:{tool:number,query:string},go:(page:number)=>void,visible:boolean}){
  const [source,edit]=useState('')
  const [revision,bump]=useState(0)
  const [tool,select]=useState(0)
  useEffect(()=>select(request.tool),[request])
  const {version}=useAcademic()
  return <section className="life">
    <header><small>STUDENT TOOLKIT</small><h1>What would help right now?</h1>
      <p>Switch tools without losing your work. Download what you need before refreshing.</p></header>
    <div className="tools">{features.map(([name,Icon],i)=><button key={name} aria-pressed={tool===i} onClick={()=>select(i)}><Icon size={19}/>{name}</button>)}</div>
    <div className="workspace">
      <div hidden={tool!==0}><Lecture transfer={text=>{
        if(source&&source!==text&&!confirm('Replace your tutor notes with this lecture?'))return
        edit(text);bump(n=>n+1);select(7)
      }} go={go} active={visible&&tool===0}/></div>
      <div hidden={tool!==1}><Rescue go={go} key={version}/></div>
      <div hidden={tool!==2}><Focus/></div>
      <div hidden={tool!==3}><Grades/></div>
      <div hidden={tool!==4}><Budget/></div>
      <div hidden={tool!==5}><Reach/></div>
      <div hidden={tool!==6}><Discover request={request}/></div>
      <div hidden={tool!==7}><Tutor key={revision} source={source} edit={edit} active={visible&&tool===7} study={()=>go(1)}/></div>
    </div>
  </section>
}
