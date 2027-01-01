import {useState,useEffect} from 'react'
import {useAcademic} from './AcademicData'
import {readCards,reviewTime,type Card} from '../utils/recall'

export default function Recall(){
  const {cards,setCards}=useAcademic()
  const [shown,reveal]=useState(false)
  const [now,clock]=useState(Date.now)
  const [message,notify]=useState('')
  const [attempt,write]=useState('')
  useEffect(()=>{
    const timer=setInterval(()=>clock(Date.now()),15000)
    return ()=>clearInterval(timer)
  },[])
  const ready=cards.filter(c=>c.due<=now)
  const card=ready[0]
  function replace(next:Card[],message:string){
    setCards(next)
    reveal(false)
    write('')
    clock(Date.now())
    notify(message)
  }
  function schedule(days:number){
    const due=reviewTime(Date.now(),days)
    replace([...cards.filter(c=>c!==card),{...card,due}], 'Review scheduled for '+new Date(due).toLocaleString())
  }
  function download(){
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([JSON.stringify(cards)],{type:'application/json'}))
    a.download='bloom-cards.json'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),10000)
  }
  return <section className="agenda recall">
    <h2>Recall practice</h2>
    <p>Close your notes. Try an answer first, then check it against your own example.</p>
    <p><strong>{ready.length} ready · {cards.length} {cards.length===1?'card':'cards'}</strong></p>
    <p role="status">{message}</p>
    {card ? <div className="suggestion">
      <h3>{card.question}</h3>
      <label>Your attempt (optional)<textarea rows={3} value={attempt} onChange={e=>write(e.target.value)} maxLength={1200}/></label>
      {!shown ? <button onClick={()=>reveal(true)}>Check answer</button> : <>
        <p className="reference">{card.answer}</p>
        <p>What did you miss? Explain it in your own words, then choose when to try again.</p>
        <div className="actions">{[0,1,3,7].map(days=>
          <button key={days} onClick={()=>schedule(days)}>{days===0?'In 10 minutes':days===1?'Tomorrow':'In '+days+' days'}</button>)}</div>
      </>}
    </div> : cards.length>0 && <p>Next review · {new Date(Math.min(...cards.map(c=>c.due))).toLocaleString()}</p>}
    <form onSubmit={e=>{
      e.preventDefault()
      const data=new FormData(e.currentTarget)
      const question=String(data.get('question')).trim()
      const answer=String(data.get('answer')).trim()
      if(!question || !answer)return notify('Enter both a question and an answer.')
      if(cards.length>=500)return notify('This deck is full. Download a copy before removing cards.')
      setCards([...cards,{question,answer,due:0}])
      notify('Card added.')
      e.currentTarget.reset()
    }}>
      <label>Question<input name="question" required maxLength={240} placeholder="Why does the loop stop?"/></label>
      <label>Reference answer<textarea name="answer" required rows={2} maxLength={1200}/></label>
      <button type="submit">Add card</button>
    </form>
    <p>Refreshing clears cards. Download before leaving, then import to continue. Files contain questions, answers and review dates. Attempts stay in this tab.</p>
    <button disabled={!cards.length} onClick={download}>Download cards</button>
    <label>Import cards<input type="file" accept=".json" onChange={async e=>{
      const file=e.target.files?.[0]
      e.target.value=''
      if(!file)return
      try{
        if(file.size>5000000)throw Error()
        const next=readCards(await file.text())
        if(!cards.length || window.confirm('Replace this deck with the imported cards?'))replace(next,'Deck loaded.')
      }catch{notify('Invalid deck. Your cards are unchanged.')}
    }}/></label>
    {!!cards.length && <details><summary>Manage cards</summary>
      <ul>{cards.map((c,i)=><li key={i}>{c.question} · {c.due<=now?'Ready':new Date(c.due).toLocaleString()}
        <button onClick={()=>replace(cards.filter(x=>x!==c),'Card removed.')}>Remove card</button></li>)}</ul>
    </details>}
    <details><summary>Why practise this way?</summary>
      <p>Research supports testing yourself and spreading practice over time. The intervals here are choices, not a proven schedule for every subject.</p>
      <a href="https://pubmed.ncbi.nlm.nih.gov/26173288/" target="_blank" rel="noreferrer">Read the learning techniques review ↗</a>
    </details>
  </section>
}
