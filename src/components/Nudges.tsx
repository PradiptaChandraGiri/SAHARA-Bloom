import {useState,useEffect,useRef} from 'react'
import {useAcademic} from './AcademicData'
import {upcoming,motionMagnitude} from '../utils/assistant'

export default function Nudges(){
  const {items}=useAcademic()
  const [deadlines,enable]=useState(false)
  const [interval,choose]=useState(0)
  const [motion,watch]=useState(false)
  const [status,report]=useState('')
  const [alert,warn]=useState('')

  const [dismiss,hide]=useState('')
  const [now,clock]=useState(Date.now)
  const last=useRef(0)
  const sensor=useRef(0)
  const alive=useRef(true)
  const attempt=useRef(0)
  useEffect(()=>()=>{alive.current=false},[])
  useEffect(()=>{
    if(!deadlines&&!interval&&!motion)return
    const tick=()=>{
      if(document.hidden){last.current=Date.now();return}
      const t=Date.now()
      clock(t)
      if(motion&&sensor.current&&t-sensor.current>30000){
        watch(false);report('Motion readings stopped. Try again with the phone awake.');return
      }
      if(interval&&t-last.current>=interval*60000){
        warn(motion?'Your device has been still. If you’re studying, consider a stretch or a change of position.':'Time for a short screen break. Look away or change position if comfortable.')
        last.current=t
      }
    }
    const timer=setInterval(tick,5000)
    document.addEventListener('visibilitychange',tick)
    return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',tick)}
  },[deadlines,interval,motion])
  useEffect(()=>{
    if(!motion)return
    sensor.current=0
    let baseline:number|undefined
    const measure=(event:DeviceMotionEvent)=>{
      const a=event.accelerationIncludingGravity
      if(!a)return
      const g=motionMagnitude(a.x,a.y,a.z)
      if(g===null)return
      if(!sensor.current)report('Motion active · raw readings stay on this device.')
      sensor.current=Date.now()
      if(baseline!==undefined&&Math.abs(g-baseline)>1.2)last.current=Date.now()
      baseline=g
    }
    const stop=()=>{if(document.hidden){watch(false);report('Motion stopped when the tab was hidden.')}}
    window.addEventListener('devicemotion',measure)
    document.addEventListener('visibilitychange',stop)
    const timeout=setTimeout(()=>{if(!sensor.current){watch(false);report('No motion readings. Timer reminders are still available.')}},8000)
    return ()=>{window.removeEventListener('devicemotion',measure);clearTimeout(timeout);document.removeEventListener('visibilitychange',stop)}
  },[motion])
  async function toggle(){
    const token=++attempt.current
    if(motion){watch(false);report('Motion off.');return}
    const sensorApi=window.DeviceMotionEvent as typeof DeviceMotionEvent & {requestPermission?:()=>Promise<string>}
    if(!sensorApi)return report('This device does not provide motion readings.')
    try{
      if(sensorApi.requestPermission&&await sensorApi.requestPermission()!=='granted')return report('Motion permission declined.')
      if(!alive.current||document.hidden||token!==attempt.current)return
      last.current=Date.now();watch(true);choose(n=>n||30);report('Waiting for a motion reading…')
    }catch{report('Motion access unavailable.')}
  }
  const next=deadlines?upcoming(items,now).find(i=>i.at>=now&&i.at-now<=15*60000&&i.id+'-'+i.at!==dismiss):undefined
  return <div className="nudges">
    {(alert||next)&&<div className="notice" role="status">{alert||next?.title+' starts or is due within 15 minutes.'}
      <button onClick={()=>alert?warn(''):hide(next!.id+'-'+next!.at)}>Dismiss</button></div>}
    <details>
      <summary>Smart reminders {deadlines||interval?'· On':'· Off'}</summary>
      <p>In this tab only. Motion senses your phone, not your posture or health. Timers pause and motion stops when you hide this tab.</p>
      <button aria-pressed={deadlines} onClick={()=>{enable(!deadlines);clock(Date.now());hide('')}}>15-minute alerts · {deadlines?'On':'Off'}</button>
      <label>Break interval <select value={interval} onChange={e=>{
        const n=+e.target.value;choose(n);last.current=Date.now();warn('')
        if(!n){attempt.current++;watch(false);report('')}
      }}><option value="0">Off</option>{[15,25,30,45,60].map(n=><option key={n} value={n}>{n} min</option>)}</select></label>
      <button onClick={toggle}>{motion?'Stop motion':'Use phone motion'}</button>
      <button onClick={()=>{attempt.current++;enable(false);choose(0);watch(false);warn('');report('')}}>Turn all off</button>
      <p role="status">{status}</p>
    </details>
  </div>
}
