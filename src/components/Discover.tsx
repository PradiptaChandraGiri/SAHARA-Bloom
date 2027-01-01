import {useState,useRef,useEffect} from 'react'
import {events,ideas,paths,repositories,route,topic,type Repo} from '../utils/discover'
import {useAcademic} from './AcademicData'

function Link({url,name}:{url:string,name:string}){
  return <a className="resource" href={url} target="_blank" rel="noreferrer">{name} ↗</a>
}
function Github({initial}:{initial:string}){
  const [query,type]=useState(initial)
  const [lang,pick]=useState('')
  const [license,select]=useState('mit')
  const [results,list]=useState<Repo[]>([])
  const [message,tell]=useState('')
  const request=useRef<AbortController|null>(null)
  useEffect(()=>()=>request.current?.abort(),[])
  const search=new URLSearchParams({q:query.trim()+' license:'+license+(lang?' language:'+lang:'')+' archived:false',sort:'stars',per_page:'12'})
  return <>
    <h3>Find reusable code</h3>
    <form onSubmit={async e=>{
      e.preventDefault()
      if(!query.trim())return tell('Enter a topic.')
      request.current?.abort()
      const controller=new AbortController()
      request.current=controller
      const timer=setTimeout(()=>controller.abort(),12000)
      list([]);tell('Searching GitHub…')
      try{
        const response=await fetch('https://api.github.com/search/repositories?'+search,{signal:controller.signal,credentials:'omit'})
        if(!response.ok)throw Error()
        const matches=repositories((await response.json()).items)
        if(request.current!==controller)return
        list(matches)
        tell(matches.length?matches.length+' results from GitHub. Check each license before reuse.':'No matching repositories. Try fewer words or another license.')
      }catch{if(request.current===controller)tell('GitHub search is unavailable or rate limited. Open the search below or retry later.')}
      finally{clearTimeout(timer)}
    }}>
      <label>Repository topic<input required maxLength={100} value={query} onChange={e=>type(e.target.value)}/></label>
      <div className="fields">
        <label>Programming language<select value={lang} onChange={e=>pick(e.target.value)}><option value="">Any</option>{['Python','TypeScript','JavaScript','Java','C++','Go','Rust','Kotlin','Dart'].map(l=><option key={l}>{l}</option>)}</select></label>
        <label>License<select value={license} onChange={e=>select(e.target.value)}>{['mit','apache-2.0','bsd-3-clause','gpl-3.0'].map(l=><option value={l} key={l}>{l.toUpperCase()}</option>)}</select></label>
      </div>
      <button>Search GitHub</button>
      <small>Only search terms and filters are sent to GitHub. Use public keywords.</small>
    </form>
    <p role="status">{message}</p>
    <Link url={'https://github.com/search?type=repositories&'+search} name="Open search on GitHub"/>
    {results.map(r=><article key={r.name}><Link url={'https://github.com/'+r.name} name={r.name}/><p>{r.description}</p><small>{r.license} · {r.stars} stars</small></article>)}
  </>
}

export default function Discover({request}:{request:{query:string}}){
  const [text,type]=useState('')
  const [q,apply]=useState('')
  const [tab,pick]=useState(0)
  const [branch,choose]=useState('All')
  const [place,where]=useState('')
  const [scope,scale]=useState('Weekend')
  const [feedback,say]=useState('')
  const {items,setItems}=useAcademic()
  useEffect(()=>{
    if(!request.query)return
    type(request.query);apply(topic(request.query));pick(route(request.query));where('');choose('All')
  },[request])
  const key=encodeURIComponent(q)
  const search=(site:string)=>'https://www.google.com/search?q='+encodeURIComponent('site:'+site+' '+q)
  const links:Record<number,string[][]>={
    0:[['MIT OpenCourseWare','https://ocw.mit.edu/search/?q='+key],['NPTEL courses',search('nptel.ac.in')],['OpenStax textbooks',search('openstax.org')],['University lecture PDFs',search('edu')+'+lecture+notes+filetype%3Apdf'],['YouTube lectures','https://www.youtube.com/results?search_query='+key+'+lecture']],
    4:[['AICTE internships · India','https://internship.aicte-india.org/'],['Google Summer of Code','https://summerofcode.withgoogle.com/'],['Internship search',search('linkedin.com/jobs')+'+internship'],['Interview practice','https://www.hackerrank.com/domains']],
    5:[['National Scholarship Portal · India','https://scholarships.gov.in/'],['GitHub Student Developer Pack','https://education.github.com/pack'],['DAAD scholarships',search('daad.de')+'+scholarship'],['Erasmus Mundus',search('erasmus-plus.ec.europa.eu')+'+scholarships']],
    6:[['Google Scholar','https://scholar.google.com/scholar?q='+key],['arXiv preprints','https://arxiv.org/search/?searchtype=all&query='+key],['Kaggle datasets','https://www.kaggle.com/datasets?search='+key],['UCI datasets','https://archive.ics.uci.edu/datasets?search='+key]]
  }
  const matches=events.filter(([,city,,,],i)=>Date.parse('2027-'+events[i][3]+'T23:59:59Z')>=Date.now() &&
    (city+' '+events[i][0]).toLowerCase().includes(place.trim().toLowerCase()))
  const filtered=ideas.filter(row=>(branch==='All'||row[0]===branch)&&(!q||q.toLowerCase().split(/\s+/).some(w=>row.join(' ').toLowerCase().includes(w))))
  return <>
    <h2>Discover</h2>
    <form onSubmit={e=>{
      e.preventDefault()
      const t=route(text)
      pick(t);apply(topic(text));choose('All');where(t===3?topic(text):'')
    }}>
      <label>What are you looking for?<input value={text} maxLength={100} placeholder="Find GitHub repos for solar forecasting" onChange={e=>type(e.target.value)}/></label>
      <button>Find resources</button>
      <small>Keyword matching chooses a category. Use the buttons below to switch.</small>
    </form>
    <div className="choices">{paths.map((name,i)=><button key={name} aria-pressed={i===tab} onClick={()=>pick(i)}>{name}</button>)}</div>
    {q&&<p>Topic · {q} <button onClick={()=>{apply('');type('');where('')}}>Clear topic</button></p>}
    {links[tab]&&<>
      <p>These links open external searches or official directories. Check eligibility, cost, licensing and dates at the source.</p>
      {links[tab].map(([name,url])=><Link key={name} name={name} url={url}/>)}
    </>}
    {tab===1&&<>
      <h3>B.Tech project studio</h3>
      <div className="fields">
        <label>Branch<select value={branch} onChange={e=>choose(e.target.value)}>{['All',...new Set(ideas.map(row=>row[0]))].map(b=><option key={b}>{b}</option>)}</select></label>
        <label>Time available<select value={scope} onChange={e=>scale(e.target.value)}><option>Weekend</option><option>Two weeks</option><option>Semester</option></select></label>
      </div>
      {!filtered.length&&<p>No matching ideas. Clear the topic or change your branch.</p>}
      {filtered.map(([b,title,goal,stack,demo,term])=><article key={title}>
        <small>{b} · {stack}</small><h3>{title}</h3><p>{goal}</p>
        <p>{scope==='Weekend'?'Build one screen with five example records.':scope==='Two weeks'?'Add import, error handling and a short demo.':'Compare two approaches, collect feedback with consent and document limitations.'}</p>
        <p><strong>Demo goal</strong> · {demo}</p>
        <button onClick={()=>{apply(term);pick(2)}}>Find related code</button>
      </article>)}
    </>}
    {tab===2&&<Github key={q} initial={q}/>}
    {tab===3&&<>
      <h3>Hackathons</h3>
      <p>Selected in-person events from the 2027 MLH calendar. These are event dates, not application deadlines. Verify registrations before planning travel.</p>
      <Link url="https://www.mlh.com/seasons/2027/events" name="MLH calendar"/>
      <Link url="https://devpost.com/hackathons" name="Devpost · online and in person"/>
      <Link url="https://unstop.com/hackathons" name="Unstop competitions"/>
      <label>Filter by event, country or city<input value={place} onChange={e=>where(e.target.value)}/></label>
      {!matches.length&&<p>No matching upcoming events in this selection. Check the live directories above.</p>}
      <p role="status">{feedback}</p>
      {matches.map(([name,city,from,to,domain])=><article key={domain}>
        <Link name={name} url={'https://'+domain}/><p>{city} · January {+from.slice(3)}–{+to.slice(3)}, 2027</p>
        <form onSubmit={e=>{
          e.preventDefault()
          const at=new Date(String(new FormData(e.currentTarget).get('at'))).getTime()
          const title='Apply · '+name
          if(!Number.isFinite(at)||at<=Date.now()||at>Date.parse('2027-'+to+'T23:59:59Z'))return say('Pick a future reminder before the event ends.')
          if(items.some(t=>t.title===title&&!t.done))return say('Already tracked on Today.')
          if(items.length>=500)return say('Your planner is full.')
          setItems([...items,{id:Math.max(0,...items.map(i=>i.id))+1,title,at,pinned:false,done:false,duration:0}])
          say(name+' added to Today. Save your study data before leaving.')
        }}>
          <label>My application reminder · local time<input type="datetime-local" name="at" required/></label>
          <button>Track on Today</button>
        </form>
      </article>)}
    </>}
  </>
}
