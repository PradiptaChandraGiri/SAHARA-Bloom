import Assistant,{type Navigation} from './components/Assistant'
import Life from './components/Life'
import Meeting from './components/Meeting'
import {AcademicProvider,useAcademic} from './components/AcademicData'
import Recall from './components/Recall'
import {useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {Flower2,BookOpen,HeartHandshake,Compass,Sunrise,Activity} from 'lucide-react'
import History from './components/History'
import Academic from './components/Academic'
import Anxiety from './components/Anxiety'
import Today from './components/Today'
import HealthJournal from './components/HealthJournal'
import {plan,jobs,energy,shorten,focusMinutes} from './utils/study'
import './index.css'
import './bloom.css'

const tabs=[['Today',Sunrise],['Study',BookOpen],['Journal',Activity],['Support',HeartHandshake],['Toolkit',Compass]] as const
function Planner({page,show}:{page:number,show:(page:number)=>void}){
 const {version}=useAcademic()
 const [started,start]=useState(page===1)
 const [goal,setGoal]=useState('')
 useEffect(()=>{if(page===1)start(true)},[page])
 const [mins,setMins]=useState(20)
 const [level,setLevel]=useState(1)
 const [task,setTask]=useState(1)
 const [done,tick]=useState(0)
 const [walk,setWalk]=useState(0)
 const [history,update]=useState<{steps:ReturnType<typeof plan>,undo:boolean}[]>([])
 const base=mins-walk>=5?plan(mins-walk,level,task):[]
 const steps=history.at(-1)?.steps??base
 const deferred=focusMinutes(base)-focusMinutes(steps)
 const summary=deferred?deferred+' min of focus left for later. Write down where to resume.':''
 function resetPlan(){update([]);tick(0)}
 const left=steps.slice(done).reduce((total,s)=>total+s.minutes,0)
 function save(){
   const link=document.createElement('a')
   link.href=URL.createObjectURL(new Blob([['My SAHARA Bloom study plan',goal.trim(),walk+' min reserved for walking',summary,...steps.map((s,i)=>(i<done?'[x] ':'[ ] ')+s.minutes+' min · '+s.label+' — '+s.detail)].join('\n')],{type:'text/plain;charset=utf-8'}))
   link.download='study-plan.txt'
   link.click()
   setTimeout(()=>URL.revokeObjectURL(link.href),10000)
 }
 return <>
  <div className="dayPage" hidden={page!==0}>
   <Today toolkit={()=>show(4)} go={p=>show(p==='health'?2:p==='checkin'?1:3)}
    start={(title,minutes,travel)=>{
      if(started && !window.confirm('Replace your current study plan and its progress? Your assignments will stay here.'))return
      resetPlan()
      setGoal(title)
      setMins(minutes)
      setWalk(travel)
      show(1)
    }}
    choose={minutes=>{setMins(minutes);show(1)}}
    session={started?{goal:goal.trim()||jobs[task],left,walk,deferred,done,total:steps.length,next:steps[done]?.label}:null}/>
  </div>
  <div hidden={page!==1}>
  <h1>Between classes</h1>
  <label className="studyGoal">What would you like to finish? (optional)
   <input value={goal} maxLength={80} placeholder="Review two lab questions" onChange={e=>setGoal(e.target.value)}/>
  </label>
  <p>Build a study plan that fits the time you actually have.</p>
  <div className="planner">
   <fieldset onChange={resetPlan}>
    <legend>Time available</legend>
    <label><b>{mins} minutes</b><input aria-label="Minutes available" type="range" min="5" max="90" step="5" value={mins} onChange={e=>setMins(+e.target.value)}/></label>
    <label>Walk to class
     <select value={walk} onChange={e=>setWalk(Number(e.target.value))}>
      {[0,5,10,15,20].map(n=><option key={n} value={n}>{n} min</option>)}
     </select>
    </label>
   </fieldset>
   <fieldset><legend>How much energy do you have?</legend>{energy.map((e,i)=><button key={e} aria-pressed={level===i} onClick={()=>{setLevel(i);resetPlan()}}>{e}</button>)}</fieldset>
   <fieldset><legend>What do you need to do?</legend>{jobs.map((e,i)=><button key={e} aria-pressed={task===i} onClick={()=>{setTask(i);resetPlan()}}>{e}</button>)}</fieldset>
  </div>
  <section className="plan"><h2 aria-live="polite">{left?left+' minutes left to plan for':!base.length||deferred?'Time to leave a bookmark':'Session complete'}</h2>
  <div className="recovery">
   <p role="status">{walk>0 && walk+' min reserved for walking. '}{!base.length?'Less than five minutes to study. Keep your task for later.':summary}</p>
   <button disabled={!left} onClick={()=>update([...history,{steps:shorten(steps,done,level,task),undo:true}])}>I lost 5 minutes</button>
   <button disabled={!history.at(-1)?.undo} onClick={()=>update(history.slice(0,-1))}>Undo interruption</button>
  </div>
  <p>Mark each step as you finish. Changing your choices resets the list.</p>
  {steps.map((s,i)=><label key={i}><input type="checkbox" checked={i<done} disabled={i>done} onChange={()=>{if(history.length)update([{steps,undo:false}]);tick(i<done?i:i+1)}}/><span><b>{s.label} · {s.minutes} min</b><br/>{s.detail}</span></label>)}
  <button className="download" onClick={save}>Download my plan</button>
  <button onClick={resetPlan}>Reset progress</button></section>
  <Recall key={version}/>
  </div>
 </>
}
function SaharaBloom(){
 const [page,show]=useState(0)
 const [request,launch]=useState<Navigation>({tool:0,query:''})
 useEffect(()=>{
   function shortcut(){
     const path=location.hash.slice(1)
     const index=['lectures','replan','focus','grades','money','ask','discover','tutor'].indexOf(path)
     if(index>=0){launch({tool:index,query:''});show(4)}
     else if(path==='journal'||path==='today')show(path==='journal'?2:0)
     else return
     history.replaceState(null,'',location.pathname+location.search)
   }
   shortcut()
   window.addEventListener('hashchange',shortcut)
   return ()=>window.removeEventListener('hashchange',shortcut)
 },[])
 const [revision,reset]=useState(0)
 useEffect(()=>{window.scrollTo(0,0)},[page])
 return <div className={page===4?'student expanded':page===0?'student home':'student'}>
  <header className="mast"><strong><Flower2 aria-hidden="true"/> SAHARA <em>Bloom</em></strong><button onClick={()=>{if(window.confirm('Clear this session, including cards, classes, assignments, notes, journal and study plan?')){launch({tool:0,query:''});reset(revision+1);show(0)}}}>Clear session</button></header>
  <nav aria-label="Student tools">{tabs.map(([title,Icon],i)=><button key={title} aria-current={page===i?'page':undefined} onClick={()=>show(i)}><Icon size={18}/>{title}</button>)}</nav>
  <main className="today" key={revision}>
    <AcademicProvider><Assistant active={page===0} go={show} launch={launch}/><Planner page={page} show={show}/>
    <div hidden={page!==2}><h1>Your journal</h1><p>Enter daily totals or try a <a download="example.csv" href="data:text/csv,date%2Csteps%2Csleep_hours%0A2026-01-02%2C4200%2C7.5%0A2026-01-03%2C3800%2C6%0A2026-01-04%2C5400%2C8%0A2026-01-09%2C5200%2C7.5%0A2026-01-10%2C4100%2C7%0A2026-01-11%2C4800%2C8">fictional example CSV</a> with Import daily totals.</p><Anxiety support={()=>show(3)}/><Academic/><History/><HealthJournal/></div><div hidden={page!==4}><Life request={request} visible={page===4} go={show}/></div></AcademicProvider>
    <div hidden={page!==3}><h1>Talk to someone</h1>
     <p>If you need urgent help, contact your local emergency services. This page is not monitored.</p>
     <section className="plan"><h2>In India</h2><a href="tel:14416">Call Tele-MANAS · 14416</a><p>Talk with a mental health professional. Outside India, use your local support service.</p></section>
     <section className="plan"><h2>On campus</h2><p>Ask student services how to arrange a confidential appointment. You could start with these words.</p><blockquote>“I’ve had a difficult week and I’d like to talk to someone. When could we meet?”</blockquote></section><Meeting/></div>
    <footer>SAHARA Bloom · Heal. Grow. Thrive. · No account needed. Unsaved entries clear on refresh. Cloud backups and ratings persist until deleted. Downloads stay on your device. This tool does not provide medical advice.</footer>
  </main>
 </div>
}
createRoot(document.getElementById('root')!).render(<SaharaBloom/>)
