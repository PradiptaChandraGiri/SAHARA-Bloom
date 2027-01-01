import {useEffect,useState} from 'react'
import {parseTotals,type Daily} from '../utils/journal'
type Handle={getFile:()=>Promise<File>}
type Picker=()=>Promise<Handle[]>

export default function HealthLink({apply,locked,watching}:{apply:(rows:Daily[])=>void,locked:boolean,watching:(active:boolean)=>void}){
  const [source,link]=useState<Handle|null>(null)
  const [message,say]=useState('')
  const api=window as Window & {showOpenFilePicker?:Picker}
  useEffect(()=>{
    if(!source)return
    let stopped=false,reading=false,previous=''
    const read=async()=>{
      if(reading || document.hidden)return
      reading=true
      try{
        const file=await source.getFile()
        if(file.size>65536)throw Error()
        const text=await file.text()
        if(stopped || text===previous)return
        const rows=parseTotals(text)
        apply(rows)
        previous=text
        say('Loaded '+rows.length+' days at '+new Date().toLocaleTimeString())
      }catch{
        if(!stopped){say('Refresh stopped. Check the CSV format and permission. Previous entries kept.');link(null);watching(false)}
      }finally{reading=false}
    }
    void read()
    const timer=setInterval(read,60000)
    document.addEventListener('visibilitychange',read)
    return ()=>{stopped=true;clearInterval(timer);document.removeEventListener('visibilitychange',read)}
  },[source,apply,watching])
  if(!api.showOpenFilePicker)return <p>This browser supports manual CSV import only.</p>
  return <details>
    <summary>Refresh from a local CSV</summary>
    <p>Choose an export updated by your own device or app. Each valid change replaces the journal. Checked every minute while this tab is visible. No direct phone connection or upload.</p>
    {source?<button onClick={()=>{link(null);watching(false);say('Refresh stopped.')}}>Stop refreshing</button>:
    <button disabled={locked} onClick={async()=>{
      if(!window.confirm('Replace this journal with the selected CSV and keep refreshing while this tab is open?'))return
      try{
        const [handle]=await api.showOpenFilePicker!()
        if(handle){link(handle);watching(true);say('Checking file…')}
      }catch{say('No file connected.')}
    }}>Connect export</button>}
    <p role="status">{message}</p>
  </details>
}
