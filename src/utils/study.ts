export const energy = ['Running on empty','Some energy','Ready to focus']
export const jobs = ['Read','Revise','Write','Practise']
const openers = [
 'Pick one heading. Turn it into a question and read for the answer.',
 'Close your notes. List what you remember, then check one gap.',
 'Write one rough paragraph. Leave the editing for later.',
 'Try one problem. Mark the first step where you get stuck.'
]
export function plan(minutes:number,level:number,job:number){
  if(!Number.isInteger(minutes)||minutes<5||minutes>90||!energy[level]||!jobs[job])throw Error('Choose 5 to 90 whole minutes and one option in each group.')
  const result:{label:string,minutes:number,detail:string}[]=[]
  const rest=Math.min(minutes-3,[5,2,1][level])
  result.push({label:'Settle in',minutes:rest,detail:'Put your phone aside. Take a moment to get comfortable.'})
  let left=minutes-rest-2
  const cap=[8,15,25][level]
  while(left>0){
    const focus=left<=cap?left:Math.min(cap,Math.ceil((left-2)/2))
    result.push({label:jobs[job],minutes:focus,detail:openers[job]})
    left-=focus
    if(left>0){
      result.push({label:'Pause',minutes:2,detail:'Look away from your screen and stretch if comfortable.'})
      left-=2
    }
  }
  result.push({label:'Leave a bookmark',minutes:2,detail:'Write the next small step so you know where to start tomorrow.'})
  return result
}

type Steps = ReturnType<typeof plan>
export function focusMinutes(steps: Steps) {
  return steps.reduce((sum, step) => sum + (jobs.includes(step.label) ? step.minutes : 0), 0)
}

export function shorten(steps: Steps, done: number, level: number, task: number) {
  const kept = steps.slice(0, done)
  const pending = steps.slice(done)
  const budget = pending.reduce((sum, s) => sum + s.minutes, 0) - 5
  if (budget < 5) return kept
  if (!done) return plan(budget, level, task)
  // Keep completed work and the final bookmark. Never end on a spare pause.
  let room = budget - 2
  for (const step of pending.slice(0, -1)) {
    if (room <= 0 || (step.label === 'Pause' && room <= step.minutes)) break
    const minutes = Math.min(room, step.minutes)
    kept.push({ ...step, minutes })
    room -= minutes
  }
  return [...kept, pending[pending.length - 1]]
}
