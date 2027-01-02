import {useState} from 'react'
import {notes,videoId,type Point} from '../utils/lecture'
import {useAcademic} from './AcademicData'

function stamp(n:number){return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')}
export default function Lecture({go,active,transfer}:{transfer:(text:string)=>void,active:boolean,go:(page:number)=>void}){
  const {cards,setCards}=useAcademic()
  const [url,setUrl]=useState('')
  const [id,open]=useState('')
  const [wide,theater]=useState(false)
  const [memo,write]=useState('')
  const [start,jump]=useState(0)
  const [raw,input]=useState('')
  const [points,show]=useState<Point[]>([])
  const [status,say]=useState('')
  const [size,limit]=useState(8)
  function generate(value:string,n:number){
    try{const result=notes(value,n);show(result);say(result.length+' highlights selected. Check them against the lecture.')}
    catch(e){say((e as Error).message)}
  }
  const source=id?'https://www.youtube.com/watch?v='+id:''
  const prompt=(p:Point,i:number)=>p.keyword?'Explain “'+p.keyword.slice(0,70)+'” in the context of this lecture.':'Explain point '+(i+1)+' in your own words.'
  return <>
    <h2>Lecture notebook</h2>
    <p>Watch a lesson here, then turn its transcript into editable highlights and recall questions.</p>
    <form onSubmit={e=>{
      e.preventDefault()
      const v=videoId(url)
      if(!v)return say('Enter a valid YouTube video link.')
      if(id&&id!==v&&(points.length||raw||memo)&&!confirm('Switch lectures and clear the current notes?'))return
      if(id&&id!==v){show([]);input('');write('')}
      open(v);jump(0);say('')
    }}>
      <label>YouTube link<input type="url" value={url} placeholder="https://www.youtube.com/watch?v=…" onChange={e=>setUrl(e.target.value)} required/></label>
      <button type="submit">Load video</button>
      <small>Loading connects to YouTube. Notes stay in this tab unless you save them.</small>
    </form>
    <div className={id&&!wide?'watch split':'watch'}>
    {id&&active&&<div className="cinema">
      <iframe title="Lecture player" key={id+start} src={'https://www.youtube-nocookie.com/embed/'+id+'?start='+start} referrerPolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen/>
      <a href={source} target="_blank" rel="noreferrer">Open on YouTube for captions or restricted playback ↗</a>
      <button onClick={()=>theater(!wide)}>{wide?'Side by side':'Theater view'}</button>
    </div>}
    <div className="pad">
    <label>My lecture notes<textarea rows={4} value={memo} onChange={e=>write(e.target.value)} placeholder="Write an example or question while watching…"/></label>
    {memo.trim()&&<button onClick={()=>{
      const a=document.createElement('a')
      a.href=URL.createObjectURL(new Blob([source+'\n'+memo],{type:'text/plain;charset=utf-8'}))
      a.download='my-notes.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
    }}>Save my notes</button>}
    <details><summary>How do I get a transcript?</summary>
      <p>On YouTube, expand the description and select Show transcript if available. Copy the text with timestamps. You can also use your own notes or a caption file. Bloom does not download audio or captions from a link.</p>
    </details>
    <label>Transcript or class notes<textarea rows={5} maxLength={300000} value={raw} placeholder="0:00 Today we’ll explore…" onChange={e=>{input(e.target.value);show([]);say('')}}/></label>
    <label>Import TXT, VTT or SRT<input type="file" accept=".txt,.srt,.vtt" onChange={async e=>{
      const file=e.target.files?.[0];e.target.value=''
      if(!file)return
      if(file.size>1200000)return say('Please split this file into smaller parts.')
      try{
        const value=await file.text()
        if(value.length>300000 || value.includes('\0'))return say('Choose a text file under 300,000 characters.')
        input(value);show([]);generate(value,size)
      }catch{say('Could not read this file.')}
    }}/></label>
    <label>Maximum highlights<select value={size} onChange={e=>limit(+e.target.value)}>{[4,8,16,24].map(n=><option key={n}>{n}</option>)}</select></label>
    <button onClick={()=>generate(raw,size)}>Make notes</button>
    {!!(memo.trim()||raw.trim()||points.length)&&<button onClick={()=>{
      const text=[memo,...(points.length?points.map(p=>p.text):[raw])].filter(Boolean).join('\n')
      if(text.length>300000)return say('Shorten your notes before sending to Tutor.')
      transfer(text)
    }}>Study these notes in Tutor</button>}
    <p role="status">{status}</p>
    {!!points.length&&<>
      <p>Selected excerpts, in lecture order. Edit them before saving. Changing the transcript clears these highlights.</p>
      {points.map((point,i)=><div key={i} className="excerpt">
        {point.at!==null && (id?<button onClick={()=>jump(point.at!)}>Go to {stamp(point.at)}</button>:<strong>{stamp(point.at)}</strong>)}
        <label>{prompt(point,i)}<textarea rows={3} maxLength={1100} value={point.text} onChange={e=>show(points.map((p,j)=>j===i?{...p,text:e.target.value}:p))}/></label>
      </div>)}
      <div className="choices">
        <button onClick={()=>{
          const batch=points.map((p,i)=>({question:prompt(p,i),answer:p.text.trim(),due:0}))
            .filter(c=>c.answer&&!cards.some(old=>old.answer===c.answer))
          if(cards.length+batch.length>500)return say('Deck full. Remove cards before importing.')
          setCards([...cards,...batch]);say(batch.length+' new cards added to Study.')
        }}>Add to recall deck</button>
        <button onClick={()=>go(1)}>Open Study</button>
        <button onClick={()=>{
          const a=document.createElement('a')
          a.href=URL.createObjectURL(new Blob([[source,memo,...points.map((p,i)=>(p.at===null?'':stamp(p.at)+' ')+prompt(p,i)+'\n'+p.text)].join('\n\n')],{type:'text/plain;charset=utf-8'}))
          a.download='lecture-notes.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
        }}>Download notes</button>
      </div>
    </>}
    </div></div>
  </>
}
