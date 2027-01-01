import {useEffect,useRef,useState} from 'react'
import {ArrowUpRight,Mic,Volume2,AudioLines,Download} from 'lucide-react'
import {brief,classify,labels,tools,taskDraft} from '../utils/assistant'
import type {PipelineVoiceState} from '../utils/voiceState'
import {useAcademic} from './AcademicData'
import Nudges from './Nudges'
import './assistant.css'

type Recognition={
  lang:string,start():void,abort():void,
  onresult:(event:{results:{transcript:string}[][]})=>void,
  onend:()=>void,onerror:()=>void
}
type LocalModel={prompt:(query:string)=>Promise<string>,destroy:()=>void}
type Browser=Window & {
  SpeechRecognition?:new()=>Recognition,webkitSpeechRecognition?:new()=>Recognition,
  LanguageModel?:{availability:()=>Promise<string>,create:()=>Promise<LocalModel>}
}
export type Navigation={tool:number,query:string}
export default function Assistant({active,go,launch}:{active:boolean,go:(i:number)=>void,launch:(n:Navigation)=>void}){
  const {items,setItems}=useAcademic()
  const [draft,prepare]=useState<ReturnType<typeof taskDraft>>(null)
  const [query,type]=useState('')
  const [answer,say]=useState('')
  const [action,setAction]=useState<ReturnType<typeof classify>>('unknown')
  const [phase,phaseTo]=useState<PipelineVoiceState>('idle')
  const [status,report]=useState('')
  const speech=useRef<Recognition|null>(null)
  const model=useRef<LocalModel|null>(null)
  const current=useRef(0)
  const api=window as Browser
  function stop(){
    current.current++
    const mic=speech.current
    speech.current=null
    mic?.abort()
    model.current?.destroy()
    model.current=null
    window.speechSynthesis?.cancel()
    phaseTo('idle')
  }
  useEffect(()=>{
    if(!active)stop()
    const hide=()=>{if(document.hidden)stop()}
    document.addEventListener('visibilitychange',hide)
    return ()=>{stop();document.removeEventListener('visibilitychange',hide)}
  },[active])
  function dictate(){
    stop()
    prepare(null)
    const Speech=api.SpeechRecognition||api.webkitSpeechRecognition
    if(!Speech)return report('Voice input is unavailable here. Type your question instead.')
    try{
      const mic=new Speech()
      speech.current=mic
      mic.lang='en-IN'
      phaseTo('listening')
      report('Listening for one request. Review it before sending.')
      mic.onresult=e=>{
        if(speech.current!==mic)return
        type(e.results[0][0].transcript.slice(0,500));say('');setAction('unknown');report('Check your words, then press Ask.')
      }
      mic.onerror=()=>{if(speech.current===mic)report('Could not hear a request. Check microphone permissions or type instead.')}
      mic.onend=()=>{if(speech.current===mic){speech.current=null;phaseTo('idle');report(s=>s.startsWith('Listening')?'Listening stopped.':s)}}
      mic.start()
    }catch{stop();report('Voice could not start. Try typing instead.')}
  }
  async function ask(text:string,explain=false){
    stop();report('');type(text);say('')
    const task=explain?null:taskDraft(text,Date.now())
    prepare(task)
    if(task){
      setAction('unknown')
      say('Add “'+task.title+'” to Today for '+new Date(task.at).toLocaleString()+'?')
      return
    }
    const id=current.current
    const key=explain?'unknown':classify(text)
    setAction(key)
    if(key==='agenda')return say(brief(items,Date.now()))
    if(key!=='unknown')return say('Try '+labels[key]+'. '+(key==='discover'?'Review your search terms before opening any external service.':'You can open it below.'))
    const fallback='On-device AI is unavailable here. Try “What is due?”, “Find GitHub projects” or “Open lectures”.'
    if(!api.LanguageModel)return say(fallback)
    phaseTo('thinking')
    try{
      const available=await api.LanguageModel.availability()
      if(id!==current.current)return
      if(available!=='available')return say(fallback)
      const session=await api.LanguageModel.create()
      if(id!==current.current){session.destroy();return}
      model.current=session
      const reply=await session.prompt('Give a short educational explanation for a university student. Admit uncertainty. Do not claim live access or provide medical or financial advice. Question: '+text)
      if(id===current.current)say('On-device AI · Check important facts.\n'+reply)
    }catch{if(id===current.current)say(fallback)}
    finally{if(id===current.current){model.current?.destroy();model.current=null;phaseTo('idle')}}
  }
  function open(){
    if(action==='unknown')return
    if(action in tools){launch({tool:tools[action as keyof typeof tools],query:action==='discover'?query:''});go(4)}
    else if(action==='agenda')document.querySelector('.agenda')?.scrollIntoView({block:'center'})
    else go(action==='study'?1:action==='journal'?2:3)
  }
  return <>
    <section hidden={!active} className="copilot" aria-label="Bloom assistant">
      <div className="assistHead"><AudioLines size={22}/><strong>Ask Bloom</strong><small>Student assistant</small></div>
      <form onSubmit={e=>{e.preventDefault();if(query.trim())void ask(query.trim())}}>
        <input aria-label="Ask Bloom" value={query} maxLength={500} onChange={e=>{prepare(null);type(e.target.value);say('');setAction('unknown');if(phase!=='idle')stop()}} placeholder="Ask about deadlines, lectures or projects"/>
        {phase==='idle'?<><button type="button" aria-label="Voice input" onClick={dictate}><Mic size={18}/></button><button type="submit">Ask</button></>:<button type="button" onClick={()=>{stop();report('Stopped.')}}>Stop</button>}
      </form>
      <div className="suggestions">{['What is due?','Find hackathons','Focus timer'].map(q=><button key={q} onClick={()=>ask(q)}>{q}</button>)}</div>
      <p role="status">{phase==='thinking'?'Thinking…':status}</p>
      {answer&&<div className="response"><p aria-live="polite">{answer}</p>
        {action!=='unknown'&&<button onClick={open}>Open {labels[action]} <ArrowUpRight size={16}/></button>}
        {window.speechSynthesis&&<button onClick={()=>{
          stop()
          const msg=new SpeechSynthesisUtterance(answer)
          const local=window.speechSynthesis.getVoices().find(v=>v.localService&&v.lang.startsWith('en'))
          if(!local)return report('No local English voice available. Read the text above.')
          msg.voice=local
          const token=current.current
          msg.onend=msg.onerror=()=>{if(token===current.current)phaseTo('idle')}
          phaseTo('speaking');window.speechSynthesis.speak(msg)
        }}><Volume2 size={16}/> Read aloud</button>}
      </div>}
      {draft&&<div className="suggestions"><button onClick={()=>{
        if(items.length>=500||draft.at<=Date.now())return report('Check available space and choose a future time.')
        setItems([...items,{...draft,id:Math.max(0,...items.map(i=>i.id))+1,duration:0,done:false,pinned:false}])
        prepare(null);say('Added to Today. Turn on 15-minute alerts under Smart reminders if you want an in-tab reminder.')
      }}>Confirm task</button><button onClick={()=>{prepare(null);say('Cancelled.')}}>Cancel task</button></div>}
      {!answer&&<div className="tryTask"><button onClick={()=>ask('Add lab report in 2 hours')}>Try “Add lab report in 2 hours”</button></div>}
      <small className="voicePrivacy">Voice listens once. Your browser may process audio online.</small>
      <details><summary>Voice, AI & Android</summary>
        <p>English voice input listens once. Your browser may send audio to its speech service. The command classifier runs locally. Only the text you submit for explanation goes to an available on-device model.</p>
        <button disabled={!query.trim()} onClick={()=>ask(query,true)}>Explain with browser AI</button>
        <a download href="/Bloom.apk"><Download size={16}/> Android voice shortcuts · APK</a>
        <p>Android 8 or later. Opens Bloom in a browser. The companion uses your phone’s speech service.</p>
        <a href="/agentscope-license.txt" target="_blank" rel="noreferrer">AgentScope voice state · Apache 2.0</a>
      </details>
    </section>
    <Nudges/>
  </>
}
