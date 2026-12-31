import { useState } from 'react'

export type Entry = { time: string, score: number, factors: string[], tip: string }

export default function Review({ entries }: { entries: Entry[] }) {
  const [review, setReview] = useState(false)
  const last = entries.at(-1)
  if (!last) return null
  return <section>
    <h3>One thing to try</h3><p>{last.tip}</p>
    <h3>How the model responds</h3>
    <p>Changing one rating at a time to 5, with all other answers fixed, shifts the score by these amounts. This is a model comparison, not a cause or a treatment effect.</p>
    <ul>{last.factors.map(f => <li key={f}>{f}</li>)}</ul>
    <h3>Session history</h3>
    <p>Each estimate is a scenario. Differences may reflect edited answers rather than a change in wellbeing.</p>
    <ol>{entries.map((e,i)=><li key={i}>{e.time} · {e.score.toFixed(2)} / 10 {i>0 && ' · change '+(e.score-entries[i-1].score).toFixed(2)}</li>)}</ol>
    <button type="button" onClick={()=>setReview(!review)}>{review?'Hide summary':'Show counselor summary'}</button>
    {review && <aside><h3>Discuss together</h3><p>Latest experimental estimate {last.score.toFixed(2)} / 10 across {entries.length} scenarios. No information has been sent.</p>
      <p>Which part of this week felt hardest? What would make tomorrow easier?</p>
      <label>Agreed next step<textarea maxLength={300}/></label></aside>}
    <p><a href="https://wa.me/?text=Could%20you%20remind%20me%20to%20take%20a%20break%20today%3F" target="_blank" rel="noreferrer">Ask a friend for a reminder on WhatsApp</a> · Choose a recipient and send it yourself. No scores included.</p>
  </section>
}
