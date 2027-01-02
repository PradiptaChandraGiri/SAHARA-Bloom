import type {Item} from './agenda.ts'

// Original labeled examples. Multinomial naive Bayes, uniform prior, Laplace smoothing.
const examples={
  tutor:'tutor | quiz me | ask my document | study tutor | compare with my notes',
  agenda:'what is due today | next class | deadlines coming up | show assignments | exams tomorrow | what is on my schedule | my timetable | pending tasks',
  lecture:'watch youtube video | lecture notes | transcript highlights | open lectures | video captions | summarize a lecture',
  focus:'start focus timer | focus room | study timer | concentrate now | pomodoro | timer for studying',
  replan:'replan my day | falling behind | reschedule work | rebuild day | missed class | running late',
  grades:'attendance calculator | grade target | marks required | final assessment | grades | exam scores',
  money:'budget | money left | spending | bills | how much can I spend | payday',
  discover:'find github projects | hackathons in india | find scholarships | find internships | search repositories | opportunities | find research papers | find notes | project ideas | find datasets | careers',
  support:'counselor | need support | talk to someone | campus support | counseling',
  journal:'sleep and steps | health journal | movement history | private backup | restore cards | cloud',
  study:'study plan | study session | practice recall cards | flashcards | revise | study planner',
  ask:'extension email | write to professor | missed lecture email | ask for help | request accommodations | ask for internship feedback'
}
type Skill=keyof typeof examples
const tokenize=(s:string)=>s.toLowerCase().match(/[a-z]+/g)?.filter(w=>!['the','a','i','on','is','in','for','and','can','to','my','what','how','me','please','open','show'].includes(w))||[]
const words=new Set<string>()
const models=Object.entries(examples).map(([skill,training])=>{
  const terms=tokenize(training)
  const counts=new Map<string,number>()
  for(const term of terms){words.add(term);counts.set(term,(counts.get(term)||0)+1)}
  return {skill:skill as Skill,counts,n:terms.length}
})
export function classify(value:string):Skill|'unknown'{
  const tokens=tokenize(value).filter(t=>words.has(t))
  if(!tokens.length)return 'unknown'
  if(tokens.some(t=>['github','hackathons','internships','repositories','scholarships'].includes(t)))return 'discover'
  return models.map(m=>({skill:m.skill,score:tokens.reduce((s,w)=>s+Math.log((1+(m.counts.get(w)||0))/(m.n+words.size)),0)}))
    .sort((a,b)=>b.score-a.score)[0].skill
}
export const tools={tutor:7,lecture:0,replan:1,focus:2,grades:3,money:4,ask:5,discover:6}
export const labels={tutor:'Study tutor',lecture:'Lecture notebook',replan:'Rebuild my day',focus:'Focus room',grades:'Attendance and grades',money:'Budget',ask:'Request drafts',discover:'Discover',support:'Support',journal:'Journal',study:'Study',agenda:'Today'}
export function upcoming(items:Item[],time:number){
  return items.filter(i=>!i.done&&(i.duration?i.at+i.duration*60000>time:true)).sort((a,b)=>a.at-b.at)
}
export function brief(items:Item[],time:number){
  const sorted=upcoming(items,time)
  const next=sorted.find(i=>i.at>=time)
  const late=sorted.filter(i=>i.at<time&&!i.duration)
  const current=sorted.find(i=>i.at<time&&i.duration)
  return [current?'In progress · '+current.title+'.':'',next?'Next up · '+next.title+' · '+new Date(next.at).toLocaleString()+'.':'',late.length?late.length+' overdue. Oldest · '+late[0].title+'.':''].filter(Boolean).join(' ')||'Your schedule is clear. Add a class, exam or assignment on Today.'
}
export function motionMagnitude(x:number|null,y:number|null,z:number|null){
  if(x==null||y==null||z==null||![x,y,z].every(Number.isFinite))return null
  return Math.hypot(x,y,z)
}

export function taskDraft(text:string,now:number){
  const m=text.trim().match(/^(?:add|create|remind me to)\s+(?:an?\s+)?(?:assignment\s+|task\s+)?(.{1,80}?)\s+(?:in\s+)(\d{1,3})\s+(minutes?|hours?|days?)\.?$/i)
  if(!m||!+m[2])return null
  const duration=+m[2]*(m[3].toLowerCase().startsWith('day')?1440:m[3].toLowerCase().startsWith('hour')?60:1)
  return {title:m[1].trim(),at:now+duration*60000}
}
export function greeting(text:string){
  const message=text.toLowerCase().trim().replace(/[!.,?]+$/,'').trim()
  if(/^(hi+|hey+|hello+|namaste|good (morning|afternoon|evening))( (there|bloom))?$/.test(message))
    return 'Hi! I’m Bloom. What would you like to work on today? I can check deadlines, plan study time or help find opportunities.'
  if(/^(thank you|thanks|thank you bloom|thanks bloom)$/.test(message))return 'You’re welcome! What would you like to do next?'
  if(/^(help|what can you do|how can you help)$/.test(message))return 'Try “What is due?”, “Add lab report in 2 hours”, “Find internships” or “What do you remember?”'
  return ''
}
