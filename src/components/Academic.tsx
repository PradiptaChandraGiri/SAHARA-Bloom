import { useState, type FormEvent } from 'react'
import { estimate } from '../utils/dropout'

export default function Academic() {
  const [scores, setScores] = useState<number[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  function clear() {
    setScores([])
    setError('')
  }
  async function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const values = Array.from(new FormData(event.currentTarget).values(),Number)
    clear()
    setBusy(true)
    try {
      const response = await fetch('/dropout.json')
      if (!response.ok) throw Error()
      setScores(estimate(await response.json(),values))
    } catch (e) {
      setError(e instanceof Error && e.message.startsWith('Check enrollment') ? e.message :
        'Unable to load the model. Please retry.')
    } finally {
      setBusy(false)
    }
  }
  return <details className="plan">
    <summary style={{cursor:'pointer'}}>Academic progress · Dropout model</summary>
    <p>Explore a fictional first year. Use course counts and average grades on a 0–20 scale, not GPA. The example is editable. Your entries stay in this tab.</p>
    <form onSubmit={calculate} onChange={clear} onReset={clear} autoComplete="off">
      {[1,2].map(term=><fieldset key={term} disabled={busy} style={{display:'grid',gap:10}}>
        <legend>Semester {term}</legend>
        {['Courses enrolled','Courses passed','Average grade'].map((title,i)=>
          <label key={title}>{title}
            <input type="number" required name={term+'-'+i} min={i===0?1:0} max={i===2?20:26}
              step={i===2?'any':1} defaultValue={(term===1?[6,4,12]:[6,5,14])[i]}
              style={{display:'block',width:'100%',padding:8}}/>
          </label>)}
      </fieldset>)}
      <button type="submit" disabled={busy}>{busy?'Loading…':'Compare outcomes'}</button>
      <button type="reset" disabled={busy}>Reset example</button>
    </form>
    <div role="status">{error}
      {scores.length>0 && <><h3>Model scores</h3>
        {['Dropout','Still enrolled','Graduated'].map((name,i)=>
          <p key={name}>{name} · {(scores[i]*100).toFixed(1)}% <progress value={scores[i]} max={1}/></p>)}
        <p>These scores describe patterns in one institution’s data. They cannot determine your future or eligibility for aid. If coursework feels difficult, ask your academic adviser about tutoring or a revised study plan.</p>
      </>}
    </div>
    <p>Experimental model · 77.9% overall accuracy on 885 held-out records. It identified only 37 of 159 still-enrolled students correctly. No external validation at your university. Do not use for decisions about individual students.</p>
    <small>Adapted from <a href="https://doi.org/10.24432/C5MC89">Realinho et al., UCI (2021)</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Six fields selected for training.</small>
  </details>
}
