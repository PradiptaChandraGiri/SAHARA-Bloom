import {useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {Flower2,BookOpen,HeartHandshake,Sunrise,Activity} from 'lucide-react'
import History from './components/History'
import Academic from './components/Academic'
import Anxiety from './components/Anxiety'
import Today from './components/Today'
import HealthJournal from './components/HealthJournal'
import {plan,jobs,energy} from './utils/study'
import './index.css'
import './bloom.css'

const tabs=[['Today',Sunrise],['Study',BookOpen],['Journal',Activity],['Support',HeartHandshake]] as const
function Planner(){
 const [mins,setMins]=useState(20)
 const [level,setLevel]=useState(1)
 const [task,setTask]=useState(1)
 const [done,tick]=useState(0)
 const steps=plan(mins,level,task)
 const left=steps.slice(done).reduce((total,s)=>total+s.minutes,0)
 function save(){
   const link=document.createElement('a')
   link.href=URL.createObjectURL(new Blob([['My SAHARA Bloom study plan',...steps.map((s,i)=>(i<done?'[x] ':'[ ] ')+s.minutes+' min · '+s.label+' — '+s.detail)].join('\n')],{type:'text/plain;charset=utf-8'}))
   link.download='study-plan.txt'
   link.click()
   setTimeout(()=>URL.revokeObjectURL(link.href),10000)
 }
 return <>
  <h1>Between classes</h1>
  <p>Build a study plan that fits the time you actually have.</p>
  <div className="planner">
   <fieldset onChange={()=>tick(0)}>
    <legend>Time available</legend>
    <label><b>{mins} minutes</b><input aria-label="Minutes available" type="range" min="5" max="90" step="5" value={mins} onChange={e=>setMins(+e.target.value)}/></label>
   </fieldset>
   <fieldset><legend>How much energy do you have?</legend>{energy.map((e,i)=><button key={e} aria-pressed={level===i} onClick={()=>{setLevel(i);tick(0)}}>{e}</button>)}</fieldset>
   <fieldset><legend>What do you need to do?</legend>{jobs.map((e,i)=><button key={e} aria-pressed={task===i} onClick={()=>{setTask(i);tick(0)}}>{e}</button>)}</fieldset>
  </div>
  <section className="plan"><h2 aria-live="polite">{left?left+' minutes left to plan for':'Session complete'}</h2>
  <p>Mark each step as you finish. Changing your choices resets the list.</p>
  {steps.map((s,i)=><label key={i}><input type="checkbox" checked={i<done} disabled={i>done} onChange={()=>tick(i<done?i:i+1)}/><span><b>{s.label} · {s.minutes} min</b><br/>{s.detail}</span></label>)}
  <button className="download" onClick={save}>Download my plan</button>
  <button onClick={()=>tick(0)}>Reset progress</button></section>
 </>
}
function SaharaBloom(){
 const [page,show]=useState(0)
 const [revision,reset]=useState(0)
 useEffect(()=>{window.scrollTo(0,0)},[page])
 return <div className="student">
  <header className="mast"><strong><Flower2 aria-hidden="true"/> SAHARA <em>Bloom</em></strong><button onClick={()=>{if(window.confirm('Clear this session, including notes, journal and study plan?')){reset(revision+1);show(0)}}}>Clear session</button></header>
  <nav aria-label="Student tools">{tabs.map(([title,Icon],i)=><button key={title} aria-current={page===i?'page':undefined} onClick={()=>show(i)}><Icon size={18}/>{title}</button>)}</nav>
  <main className="today" key={revision}>
    <div hidden={page!==0}><Today go={p=>show(p==='health'?2:p==='checkin'?1:3)}/></div>
    <div hidden={page!==1}><Planner/></div>
    <div hidden={page!==2}><h1>Your journal</h1><p>Enter daily totals or try a <a download="example.csv" href="data:text/csv,date%2Csteps%2Csleep_hours%0A2026-01-02%2C4200%2C7.5%0A2026-01-03%2C3800%2C6%0A2026-01-04%2C5400%2C8%0A2026-01-09%2C5200%2C7.5%0A2026-01-10%2C4100%2C7%0A2026-01-11%2C4800%2C8">fictional example CSV</a> with Import daily totals.</p><Anxiety support={()=>show(3)}/><Academic/><History/><HealthJournal/></div>
    <div hidden={page!==3}><h1>Talk to someone</h1>
     <p>If you need urgent help, contact your local emergency services. This page is not monitored.</p>
     <section className="plan"><h2>In India</h2><a href="tel:14416">Call Tele-MANAS · 14416</a><p>Talk with a mental health professional. Outside India, use your local support service.</p></section>
     <section className="plan"><h2>On campus</h2><p>Ask student services how to arrange a confidential appointment. You could start with these words.</p><blockquote>“I’ve had a difficult week and I’d like to talk to someone. When could we meet?”</blockquote></section></div>
    <footer>SAHARA Bloom · Heal. Grow. Thrive. · No account needed. Unsaved entries clear on refresh. Cloud ratings persist until deleted. Downloads stay on your device. This tool does not provide medical advice.</footer>
  </main>
 </div>
}
createRoot(document.getElementById('root')!).render(<SaharaBloom/>)
