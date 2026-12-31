import {useState} from 'react'
import scenarios from '../scenarios.json'
import Review, {type Entry} from './Review'

export default function Anxiety({support}:{support:()=>void}) {
  const [entries,save] = useState<Entry[]>([])
  const last = entries.at(-1)
  return <details className="plan">
    <summary>Explore the anxiety model · Fictional profiles</summary>
    <p>These examples were scored in advance. The model missed 89% of high-band records in a dataset check. It cannot assess your wellbeing.</p>
    {scenarios.map(row=><button key={row.name} onClick={()=>save(old=>[...old,{...row,time:row.name}])}>{row.name}</button>)}
    {last && <><p role="status">SAHARA anxiety estimate · {last.time} · {last.score} / 10</p>
      <Review entries={entries}/><button onClick={()=>save([])}>Clear profile</button></>}
    <button onClick={support}>Find someone to talk to</button>
  </details>
}
