import {useEffect,useRef,useState} from 'react'
import {animate} from 'motion/mini'
import {Activity,ArrowUpRight,Bell,BookOpen,CalendarDays,Clock3,Compass,Flower2,GraduationCap,HeartHandshake,House,LibraryBig,PanelLeft,Search,Sparkles,Trash2,X} from 'lucide-react'
import {useAcademic} from './AcademicData'
import {upcoming} from '../utils/assistant'
import type {Navigation} from './Assistant'

const tabs=[['Today',House],['Study',BookOpen],['Journal',Activity],['Support',HeartHandshake],['Toolkit',Compass]] as const
const shortcuts=[
  ['Lecture notebook',LibraryBig,0,'youtube captions transcript'],
  ['Focus room',Clock3,2,'timer concentrate'],
  ['Study tutor',GraduationCap,7,'documents questions'],
  ['Opportunities',Compass,6,'discover github internships hackathons projects'],
  ['Rebuild my day',CalendarDays,1,'replan'],
  ['Grades & attendance',GraduationCap,3,'marks calculator'],
  ['Student budget',Activity,4,'money spending'],
  ['Request drafts',BookOpen,5,'email help']
] as const

export default function NavigationBar({page,show,launch,clear,compact,toggle}:{
 page:number,show:(n:number)=>void,launch:(n:Navigation)=>void,clear:()=>void,compact:boolean,toggle:()=>void
}){
  const {items}=useAcademic()
  const dialog=useRef<HTMLDialogElement>(null)
  const input=useRef<HTMLInputElement>(null)
  const [term,setTerm]=useState('')
  const [agenda,schedule]=useState(false)
  const [now,setTime]=useState(Date.now)
  const pending=upcoming(items,now)
  const urgent=pending.filter(i=>i.at<=now+86400000).length
  function open(list=false){
    schedule(list);setTerm('');setTime(Date.now())
    dialog.current?.showModal()
    requestAnimationFrame(()=>input.current?.focus())
  }
  useEffect(()=>{
    const key=(event:KeyboardEvent)=>{
      if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'){
        event.preventDefault()
        if(dialog.current?.open)dialog.current.close()
        else open()
      }
    }
    window.addEventListener('keydown',key)
    const timer=setInterval(()=>setTime(Date.now()),60000)
    return ()=>{window.removeEventListener('keydown',key);clearInterval(timer)}
  },[])
  useEffect(()=>{
    const main=document.querySelector('main')
    if(main&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      const animation=animate(main,{opacity:[0.84,1],transform:['translateY(5px)','translateY(0px)']},{duration:0.22})
      return ()=>{animation.cancel()}
    }
  },[page])
  function visit(index:number,tool?:number,target?:string){
    dialog.current?.close()
    if(tool!==undefined)launch({tool,query:''})
    show(index)
    window.scrollTo(0,0)
    if(target)requestAnimationFrame(()=>{
      const el=document.getElementById(target)
      if(el){el.scrollIntoView({block:'center'});el.focus({preventScroll:true})}
    })
  }
  const commands=[
    ...tabs.map(([name,icon],i)=>({name,icon,extra:'Workspace',run:()=>visit(i)})),
    ...shortcuts.map(([name,icon,i,extra])=>({name,icon,extra,run:()=>visit(4,i)})),
    {name:'Ask Bloom',icon:Sparkles,extra:'assistant voice',run:()=>visit(0,undefined,'bloom-query')},
    {name:'Classes & assignments',icon:CalendarDays,extra:'exam schedule',run:()=>visit(0,undefined,'schedule')}
  ]
  const entries=[...(agenda?[]:commands),...pending.map(item=>({
    name:item.title,icon:CalendarDays,extra:(item.exam?'Exam':item.duration?'Class':'Task')+' · '+new Date(item.at).toLocaleString(),
    run:()=>visit(0,undefined,'item-'+item.id)
  }))].filter(r=>(r.name+' '+r.extra).toLowerCase().includes(term.trim().toLowerCase()))
  return <>
    <header className="mast">
      <strong><Flower2 size={28} aria-hidden="true"/><span>SAHARA <em>Bloom</em></span></strong>
      <button className="fold" aria-label={compact?'Expand sidebar':'Collapse sidebar'} onClick={toggle}><PanelLeft size={18}/></button>
      <button className="finder" aria-label="Search Bloom" onClick={()=>open()}><Search size={18}/><span>Find tools, classes or tasks</span><kbd>Ctrl K</kbd></button>
      <button className="alerts" aria-label={'Upcoming and overdue · '+urgent+' within 24 hours or overdue'} onClick={()=>open(true)}><Bell size={19}/>{urgent>0&&<b>{urgent}</b>}</button>
      <button className="clear" aria-label="Clear session" onClick={clear}><Trash2 size={16}/><span>Clear session</span></button>
    </header>
    <nav aria-label="Student tools">
      <small>Workspace</small>
      {tabs.map(([title,Icon],i)=><button key={title} title={title} aria-label={title} aria-current={page===i?'page':undefined} onClick={()=>visit(i)}><Icon size={20}/><span>{title}</span></button>)}
      <div className="railExtras">
        <small>Shortcuts</small>
        {shortcuts.slice(0,4).map(([name,Icon,i])=><button key={name} title={name} aria-label={name} onClick={()=>visit(4,i)}><Icon size={19}/><span>{name}</span></button>)}
      </div>
      <button className="askShortcut" aria-label="Ask the assistant" title="Ask Bloom" onClick={()=>visit(0,undefined,'bloom-query')}><Sparkles size={19}/><span>Ask Bloom</span></button>
    </nav>
    <dialog ref={dialog} aria-label={agenda?'Upcoming and overdue':'Search Bloom'} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
      <div className="palette" onKeyDown={e=>{
        const results=Array.from(dialog.current!.querySelectorAll<HTMLButtonElement>('.matches button'))
        const i=results.indexOf(document.activeElement as HTMLButtonElement)
        if(e.key==='Enter'&&e.target===input.current){e.preventDefault();results[0]?.click()}
        if(e.key==='ArrowDown'||e.key==='ArrowUp'){
          e.preventDefault()
          const index=i+(e.key==='ArrowDown'?1:-1)
          ;(results[index]||input.current)?.focus()
        }
      }}>
       <div><Search size={19}/><input aria-label="Search tools and schedule" ref={input} value={term} placeholder={agenda?'Filter upcoming and overdue':'Search Bloom'} onChange={e=>setTerm(e.target.value)}/><button aria-label="Close search" onClick={()=>dialog.current?.close()}><X size={18}/></button></div>
       <div className="matches">{!entries.length&&<p>{agenda&&!term?'No upcoming or overdue items.':'No matches. Try another keyword.'}</p>}
        {entries.map(({name,icon:Icon,extra,run},i)=><button key={i} onClick={run}><Icon size={18}/><span>{name}<small>{extra}</small></span><ArrowUpRight size={16}/></button>)}
       </div>
      </div>
    </dialog>
  </>
}
