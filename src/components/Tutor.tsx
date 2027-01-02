import {useEffect,useRef,useState} from 'react'
import {BookOpen,ChevronRight} from 'lucide-react'
import {passages,readDocument,type Excerpt} from '../utils/tutor'
import {useAcademic} from './AcademicData'

export default function Tutor({source,edit,active,study}:{source:string,edit:(s:string)=>void,active:boolean,study:()=>void}){
  const {cards,setCards}=useAcademic()
  const [q,ask]=useState('')
  const [hits,list]=useState<Excerpt[]>([])
  const [tried,search]=useState(false)
  const [message,say]=useState('')
  const [attempt,write]=useState('')
  const [visible,reveal]=useState(false)
  const [quiz,practice]=useState(false)
  const box=useRef<HTMLTextAreaElement>(null)
  const ticket=useRef(0)
  function stop(){ticket.current++}
  useEffect(()=>{if(!active)stop();return stop},[active])
  function reset(){
    stop();list([]);search(false);say('');write('');reveal(false)
  }
  function update(text:string){
    reset();edit(text)
  }
  function card(hit:Excerpt){
    if(cards.length>=500)return say('Your deck is full. Remove a card first.')
    if(cards.some(c=>c.question===q.trim()&&c.answer===hit.text))return say('Already in your deck.')
    setCards([...cards,{question:q.trim(),answer:hit.text,due:0}])
    say('Added to Study. Download or back up your deck before leaving.')
  }
  function locate(hit:Excerpt){
    const el=box.current
    if(!el)return
    const start=source.split('\n').slice(0,hit.line-1).reduce((sum,l)=>sum+l.length+1,0)
    const index=source.indexOf(hit.text,start)
    el.focus()
    el.setSelectionRange(index,index+hit.text.length)
    el.scrollTop=el.scrollHeight*(index/Math.max(1,source.length))-el.clientHeight/2
  }
  return <>
    <h2>Study tutor</h2>
    <p>Find evidence in your notes, practise from memory and save what you missed. This tab keeps the source until you clear or refresh it.</p>
    <div className="tutorGrid">
      <section>
        {hits.length>0&&!visible&&<div className="notice">Notes hidden while you try. Compare your answer to reveal them again.</div>}
        <div hidden={hits.length>0&&!visible}>
        <label>Source notes<textarea ref={box} rows={10} maxLength={300000} value={source} placeholder="Paste lecture notes or import a text document" onChange={e=>update(e.target.value)}/></label>
        <label>Import TXT or Markdown<input type="file" accept=".txt,.md,text/plain,text/markdown" onChange={async e=>{
          const file=e.target.files?.[0];e.target.value=''
          if(!file)return
          stop()
          const id=ticket.current
          try{
            if(file.size>1200000)throw Error()
            const text=readDocument(await file.text())
            if(id===ticket.current&&(!source||confirm('Replace your current tutor notes?')))update(text)
          }catch{if(ticket.current===id)say('Could not read this document. Choose a text file up to 300,000 characters.')}
        }}/></label>
        <button disabled={!source} onClick={()=>{if(confirm('Clear the source, question and attempt? Saved cards will remain.')){update('');ask('')}}}>Clear tutor</button>
        </div>
      </section>
      <section>
        <form onSubmit={e=>{
          e.preventDefault()
          reset()
          if(!source.trim()||!q.trim())return say('Add notes and a question first.')
          list(passages(source,q));search(true);reveal(!quiz);practice(quiz)
        }}>
          <label>Question for my notes<input maxLength={240} value={q} placeholder="How does binary search work?" onChange={e=>{reset();ask(e.target.value)}}/></label>
          <div className="choices">
            <button type="button" aria-pressed={quiz} onClick={()=>{reset();practice(!quiz)}}>Try first · {quiz?'On':'Off'}</button>
            <button type="submit">Find answer</button>
          </div>
        </form>
        <p role="status">{message}</p>
        {tried&&!hits.length&&<div className="notice">No close match. Try a key term from the document or add more notes.</div>}
        {hits.length>0&&!visible&&<>
          <label>My answer<textarea value={attempt} onChange={e=>write(e.target.value)} rows={4}/></label>
          <button onClick={()=>reveal(true)}>Compare with notes</button>
        </>}
        {visible&&hits.length>0&&<>
          {attempt&&<p>Your attempt · {attempt}</p>}
          <h3><BookOpen size={18}/> Closest passages</h3>
          <p>Matched by keywords. Check the surrounding text for context.</p>
          {hits.map((hit,i)=><article key={i}>
            <button onClick={()=>locate(hit)}>Line {hit.line} <ChevronRight size={15}/></button>
            <p>{hit.text}</p>
            <button onClick={()=>card(hit)}>Save as recall card</button>
          </article>)}
          <div className="choices"><button onClick={study}>Practise in Study</button>
          </div>
        </>}
      </section>
    </div>
  </>
}
