export type Item = {
  id: number
  exam?: boolean
  title: string
  at: number
  duration: number // Zero denotes an assignment deadline.
  pinned: boolean
  done: boolean
}

export const finish = (item: Item) => item.at + item.duration * 60000

export function conflicts(items: Item[], candidate: Item) {
  return candidate.duration > 0 && items.some(item =>
    item.duration > 0 && item.at < finish(candidate) && candidate.at < finish(item))
}

export function agenda(items: Item[], now: number, walk: number) {
  const classes = items.filter(i => i.duration > 0).sort((a,b) => a.at-b.at)
  const tasks = items.filter(i => !i.duration).sort((a,b) =>
    Number(a.done)-Number(b.done) || Number(b.pinned)-Number(a.pinned) || a.at-b.at || a.id-b.id)
  const next = classes.find(i => finish(i) > now)
  const task = tasks.find(i => !i.done)
  const gap = next ? Math.floor((next.at-now)/60000) : 25
  const travel = next ? walk : 0
  const minutes = Math.max(0, Math.min(90, 5*Math.floor(gap/5)))
  return { classes, tasks, next, task, travel, minutes: minutes-travel >= 5 ? minutes : 0 }
}
export function revision(exam:Item, now:number){
  const date=new Date(exam.at)
  const today=new Date(now)
  const day=(d:Date)=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())
  const days=(day(date)-day(today))/86400000
  const reviews=[14,7,3,1].filter(n=>n<=days).map(n=>{
    const at=new Date(date)
    at.setDate(date.getDate()-n)
    return {date:at.toLocaleDateString(undefined,{day:'numeric',month:'short'}),
      activity:n===14?'List topics and gaps':n===7?'Recall without notes':n===3?'Try a timed paper':'Review missed questions'}
  })
  return {days,reviews}
}
export function calendar(at:number,now=Date.now()){
  const stamp=(time:number)=>new Date(time).toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Bloom//Study reminders//EN','BEGIN:VEVENT',
    'UID:'+at+'-'+now+'@bloom.local','DTSTAMP:'+stamp(now),'DTSTART:'+stamp(at),'DTEND:'+stamp(at+600000),
    'SUMMARY:Study check-in','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Study check-in',
    'TRIGGER:PT0S','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n')
}
